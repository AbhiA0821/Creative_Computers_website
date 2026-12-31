import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadEnv, type Plugin } from 'vite';

interface OptionItem {
  key: string;
  label: string;
}

interface QuestionItem {
  id: string;
  section: string;
  text: string;
  type: 'single' | 'multi';
  selectCount?: number;
  options: OptionItem[];
  correctLetters: string[];
  marks: number;
  explanation?: string;
}

const DEFAULT_ROUND_2_TOPICS = [
  'How practical skills like CAD, CAM, and CNC help engineers build a strong career.',
  'Describe a project, machine, or design problem you worked on and what you learned.',
  'Why accuracy, planning, and safety matter in workshops and modern manufacturing.',
  'How AI and automation are changing engineering design and manufacturing jobs.',
  'Qualities of a good team member in an engineering workplace or factory.',
  'How continuous technical training after college helps freshers become job-ready.',
  'Explain any technical tool, software, or machine you like and why it is useful.',
  'In engineering and production, what matters more: speed or quality? Share your view.',
  'Describe a situation where teamwork or clear communication helped solve a difficult task.',
  'How good communication skills help an engineer succeed in interviews and the workplace.',
  'Practical steps you would suggest to reduce mistakes and improve quality in a workshop.',
  'Where do you see yourself in your technical career over the next three years?',
];

interface TestRecord {
  id: string;
  title: string;
  instructions: string[];
  durationMinutes: number;
  showAnswers: boolean;
  status: 'Draft' | 'Live' | 'Closed';
  sections: Array<{ id: string; name: string; minutes?: number }>;
  questions: QuestionItem[];
  communication: {
    enabled: boolean;
    title: string;
    retentionDays: number;
    tasks: Array<{
      taskNumber: 1 | 2;
      type: 'topic' | 'readAloud';
      prompt: string;
      randomTopics?: string[];
      prepSeconds: number;
      maxRecordSeconds: number;
    }>;
  };
  updatedAt: string;
}

interface StartSession {
  attemptId: string;
  startToken: string;
  testId: string;
  name: string;
  phone: string;
  startedAtMs: number;
  startedAtIso: string;
  durationMinutes: number;
  used: boolean;
  questionOrderIds: string[];
  // Map questionId -> { displayKey -> originalKey }
  optionKeyMap: Record<string, Record<string, string>>;
  taskPrompts?: Record<number, { type: 'topic' | 'readAloud'; prompt: string }>;
}

interface StoredRecording {
  fileId: string;
  attemptId: string;
  taskNumber: 1 | 2;
  type: 'topic' | 'readAloud';
  prompt: string;
  mimeType: string;
  base64: string;
  durationSeconds: number;
  createdAt: string;
  deleted: boolean;
}

interface StoredAttempt {
  attemptId: string;
  reportCode: string;
  testId: string;
  testTitle: string;
  testGroupId: string;
  studentName: string;
  phone: string;
  submittedAt: string;
  totalTimeSeconds: number;
  allowedTimeSeconds: number;
  statusText: string;
  autoSubmitted: boolean;
  autoSubmitReason?: string;
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  attemptedAccuracy: number;
  showAnswers: boolean;
  strongestSection?: string;
  weakestSection?: string;
  sectionBreakdown: Array<{
    section: string;
    score: number;
    maxScore: number;
    percentage: number;
    correct: number;
    wrong: number;
    unanswered: number;
    averageTimeSeconds: number;
  }>;
  questionBreakdown: Array<{
    questionNumber: number;
    questionId: string;
    section: string;
    questionText: string;
    type: 'single' | 'multi';
    studentAnswerLabels: string[];
    correctAnswerLabels: string[];
    explanation?: string;
    marksObtained: number;
    maxMarks: number;
    timeSpentSeconds: number;
    status: 'Correct' | 'Wrong' | 'Skipped';
  }>;
  fastestQuestion?: { number: number; seconds: number };
  slowestQuestion?: { number: number; seconds: number };
  warningsCount: number;
  violations: Array<{ type: string; reason: string; timestamp: string }>;
  speaking: {
    status: 'Pending' | 'Reviewed';
    overallScore?: number;
    level?: string;
    reviewedAt?: string;
    tasks: Array<any>;
    criteriaAverages?: Record<string, number>;
  };
}

function loadAptitudeQuestionsFromDisk(rootDir: string): QuestionItem[] {
  const tsvPath = path.join(rootDir, 'question-bank', 'creative-aptitude-test.tsv');
  if (!fs.existsSync(tsvPath)) return [];
  const raw = fs.readFileSync(tsvPath, 'utf8');
  const lines = raw.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  const questions: QuestionItem[] = [];
  const keys = ['A', 'B', 'C', 'D', 'E', 'F'];

  lines.forEach((line, idx) => {
    const cols = line.split('\t');
    if (idx === 0 && cols[0]?.toLowerCase() === 'section') return;
    if (cols.length < 7) return;
    const section = (cols[0] || '').trim();
    const text = (cols[1] || '').replace(/\\n/g, '\n').trim();
    const options: OptionItem[] = [];
    for (let i = 0; i < 4; i++) {
      const lbl = (cols[2 + i] || '').trim();
      if (lbl) options.push({ key: keys[i], label: lbl });
    }
    const correctLetters = (cols[6] || '')
      .split(/[\s,;]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const marks = Number(cols[7] || '1') || 1;
    const explanation = (cols[8] || '').trim();
    const type = correctLetters.length > 1 ? 'multi' : 'single';
    questions.push({
      id: `apt-q-${questions.length + 1}`,
      section,
      text,
      type,
      selectCount: type === 'multi' ? correctLetters.length : undefined,
      options,
      correctLetters,
      marks,
      explanation: explanation || undefined,
    });
  });
  return questions;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function devTestMockPlugin(): Plugin {
  let devAdminKey = '';

  return {
    name: 'dev-test-mock-api',
    configureServer(server) {
      const rootDir = server.config.root || process.cwd();
      const env = loadEnv(server.config.mode || 'development', rootDir, '');
      const stateFile = path.join(rootDir, 'node_modules', '.vite', 'cc-dev-test-state.json');

      let savedState: any = null;
      try {
        if (fs.existsSync(stateFile)) {
          savedState = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
        }
      } catch {}

      devAdminKey =
        process.env.DEV_TEST_ADMIN_KEY ||
        env.DEV_TEST_ADMIN_KEY ||
        savedState?.ephemeralAdminKey ||
        crypto.randomBytes(6).toString('hex');

      if (!process.env.VITE_TEST_API_URL && !env.VITE_TEST_API_URL) {
        server.config.logger.info(
          `  ➜  Dev Test Mock API active at /__dev_test_api (DEV_TEST_ADMIN_KEY=${devAdminKey})`
        );
      }

      const tests = new Map<string, TestRecord>(savedState?.tests || []);
      const sessions = new Map<string, StartSession>(savedState?.sessions || []);
      const results = new Map<string, StoredAttempt>(savedState?.results || []);
      const recordings = new Map<string, StoredRecording>(savedState?.recordings || []);
      const allowedRetakes = new Set<string>(savedState?.allowedRetakes || []); // `${testId}::${phone}`
      const lookupLog = new Map<string, number[]>(); // phone -> timestamps

      const persistState = () => {
        try {
          fs.mkdirSync(path.dirname(stateFile), { recursive: true });
          fs.writeFileSync(
            stateFile,
            JSON.stringify({
              ephemeralAdminKey: devAdminKey,
              tests: Array.from(tests.entries()),
              sessions: Array.from(sessions.entries()),
              results: Array.from(results.entries()),
              recordings: Array.from(recordings.entries()),
              allowedRetakes: Array.from(allowedRetakes),
            })
          );
        } catch {}
      };

      const DEFAULT_TEST_ID = 'creative-aptitude';
      if (!tests.has(DEFAULT_TEST_ID)) {
        const legacy = tests.get('creative-aptitude-test');
        if (legacy) {
          tests.set(DEFAULT_TEST_ID, { ...legacy, id: DEFAULT_TEST_ID });
          persistState();
        }
      }
      if (!tests.has(DEFAULT_TEST_ID)) {
        const aptQuestions = loadAptitudeQuestionsFromDisk(rootDir);
        tests.set(DEFAULT_TEST_ID, {
          id: DEFAULT_TEST_ID,
          title: 'Creative Computers Aptitude & Technical Test',
          instructions: [
            'This assessment has 3 written sections (18 questions, 1 mark each) followed by a 2-task spoken communication section.',
            'For multi-select questions, all matching options must be selected to earn the mark.',
            'Keep your face clearly visible, stay in fullscreen mode, and avoid tab switching.',
          ],
          durationMinutes: 30,
          showAnswers: false,
          status: 'Live',
          sections: [
            { id: 'sec-1', name: 'Reasoning & Aptitude' },
            { id: 'sec-2', name: 'Verbal Ability & English' },
            { id: 'sec-3', name: 'Technical & General Knowledge' },
          ],
          questions: aptQuestions,
          communication: {
            enabled: true,
            title: 'Communication (Speaking) Assessment',
            retentionDays: 90,
            tasks: [
              {
                taskNumber: 1,
                type: 'topic',
                prompt: 'Introduce yourself and tell us why you want to learn this course.',
                prepSeconds: 20,
                maxRecordSeconds: 60,
              },
              {
                taskNumber: 2,
                type: 'topic',
                prompt: DEFAULT_ROUND_2_TOPICS[0],
                randomTopics: [...DEFAULT_ROUND_2_TOPICS],
                prepSeconds: 20,
                maxRecordSeconds: 60,
              },
            ],
          },
          updatedAt: new Date().toISOString(),
        });
        persistState();
      } else {
        // Migrate any previously seeded placeholder Round 2 prompt to random topics
        let migrated = false;
        tests.forEach((t) => {
          if (t.communication?.tasks) {
            t.communication.tasks = t.communication.tasks.map((task) => {
              if (task.taskNumber === 2 && task.prompt.includes('[Passage to be provided')) {
                migrated = true;
                return {
                  ...task,
                  type: 'topic',
                  prompt: DEFAULT_ROUND_2_TOPICS[0],
                  randomTopics: [...DEFAULT_ROUND_2_TOPICS],
                  maxRecordSeconds: 60,
                };
              }
              return task;
            });
          }
        });
        if (migrated) persistState();
      }

      const sendJson = (res: any, status: number, body: unknown) => {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(body));
      };

      const sanitizeStudentTest = (test: TestRecord) => ({
        id: test.id,
        title: test.title,
        instructions: test.instructions,
        durationMinutes: test.durationMinutes,
        showAnswers: test.showAnswers,
        sections: test.sections,
        questions: test.questions.map((q) => ({
          id: q.id,
          section: q.section,
          text: q.text,
          type: q.type,
          selectCount: q.selectCount,
          options: q.options,
          marks: q.marks,
        })),
        communication: test.communication,
      });

      const stripReportForStudent = (attempt: StoredAttempt) => {
        const { questionBreakdown, ...rest } = attempt;
        return {
          ...rest,
          questionBreakdown: questionBreakdown.map((row) =>
            attempt.showAnswers
              ? row
              : {
                  questionNumber: row.questionNumber,
                  questionId: row.questionId,
                  section: row.section,
                  questionText: row.questionText,
                  type: row.type,
                  studentAnswerLabels: row.studentAnswerLabels,
                  marksObtained: row.marksObtained,
                  maxMarks: row.maxMarks,
                  timeSpentSeconds: row.timeSpentSeconds,
                  status: row.status,
                }
          ),
        };
      };

      const computeBatchSummary = (testId: string) => {
        const test = tests.get(testId);
        const testAttempts = Array.from(results.values()).filter((r) => r.testId === testId);
        const maxScore =
          test?.questions.reduce((acc, q) => acc + q.marks, 0) ||
          testAttempts[0]?.maxScore ||
          0;
        const scores = testAttempts.map((r) => r.score);
        const averageScore =
          scores.length > 0
            ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2))
            : 0;
        const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
        const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

        const secMap = new Map<string, number[]>();
        const qMap = new Map<
          string,
          { section: string; text: string; correct: number; wrong: number; total: number; times: number[] }
        >();

        testAttempts.forEach((a) => {
          a.sectionBreakdown.forEach((s) => {
            if (!secMap.has(s.section)) secMap.set(s.section, []);
            secMap.get(s.section)!.push(s.percentage);
          });
          a.questionBreakdown.forEach((q) => {
            if (!qMap.has(q.questionId)) {
              qMap.set(q.questionId, {
                section: q.section,
                text: q.questionText,
                correct: 0,
                wrong: 0,
                total: 0,
                times: [],
              });
            }
            const item = qMap.get(q.questionId)!;
            item.total += 1;
            if (q.status === 'Correct') item.correct += 1;
            else item.wrong += 1;
            item.times.push(q.timeSpentSeconds);
          });
        });

        const sectionAverages = Array.from(secMap.entries()).map(([section, pcts]) => ({
          section,
          averagePercentage: Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length),
        }));

        const questionStats = Array.from(qMap.entries()).map(([questionId, stat], i) => ({
          questionId,
          number: i + 1,
          section: stat.section,
          questionText: stat.text,
          accuracyPercent: stat.total ? Math.round((stat.correct / stat.total) * 100) : 0,
          wrongCount: stat.wrong,
          averageTimeSeconds: stat.times.length
            ? Number((stat.times.reduce((a, b) => a + b, 0) / stat.times.length).toFixed(1))
            : 0,
        }));

        return {
          testId,
          testTitle: test?.title || testAttempts[0]?.testTitle || testId,
          attempts: testAttempts.length,
          averageScore,
          highestScore,
          lowestScore,
          maxScore,
          sectionAverages,
          questionStats,
        };
      };

      server.middlewares.use('/__dev_test_api', async (req: any, res: any) => {
        try {
          if (req.method === 'GET') {
            const urlObj = new URL(req.url || '/', 'http://localhost');
            const action = urlObj.searchParams.get('action');
            const id = urlObj.searchParams.get('id') || '';
            if (action === 'test') {
              const test = tests.get(id);
              if (!test) return sendJson(res, 404, { ok: false, error: 'Test not found.' });
              if (test.status !== 'Live') {
                return sendJson(res, 403, { ok: false, error: 'This test is currently not open.' });
              }
              return sendJson(res, 200, { ok: true, test: sanitizeStudentTest(test) });
            }
            return sendJson(res, 400, { ok: false, error: 'Unsupported action.' });
          }

          if (req.method === 'POST') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) chunks.push(chunk);
            const rawBody = Buffer.concat(chunks).toString('utf8');
            const body = JSON.parse(rawBody || '{}');
            const action = body.action;

            if (action === 'start') {
              const test = tests.get(body.testId);
              const name = String(body.name || '').trim();
              const phone = String(body.phone || '').trim();
              if (!test || test.status !== 'Live') {
                return sendJson(res, 403, { ok: false, error: 'Test is not active.' });
              }
              if (!name || !/^[6-9]\d{9}$/.test(phone)) {
                return sendJson(res, 400, { ok: false, error: 'Enter a valid name and 10-digit Indian phone number.' });
              }
              const key = `${test.id}::${phone}`;
              const alreadyDone = Array.from(results.values()).some(
                (r) => r.testId === test.id && r.phone === phone
              );
              if (alreadyDone && !allowedRetakes.has(key)) {
                return sendJson(res, 409, {
                  ok: false,
                  error: 'An attempt for this test with this phone number already exists. Ask the administrator to allow a retake.',
                });
              }
              const activeSession = Array.from(sessions.values()).find(
                (s) =>
                  s.testId === test.id &&
                  s.phone === phone &&
                  !s.used &&
                  Date.now() - s.startedAtMs < (s.durationMinutes * 60 + 60) * 1000
              );
              if (activeSession && !allowedRetakes.has(key)) {
                return sendJson(res, 409, {
                  ok: false,
                  error: 'An active attempt for this phone number is already in progress.',
                });
              }
              allowedRetakes.delete(key);

              // Shuffle questions within each fixed section order + shuffle options per question
              const optionKeyMap: Record<string, Record<string, string>> = {};
              const shuffledQuestions: any[] = [];
              const displayKeys = ['A', 'B', 'C', 'D', 'E', 'F'];
              const sectionNames =
                test.sections.length > 0
                  ? test.sections.map((s) => s.name)
                  : Array.from(new Set(test.questions.map((q) => q.section)));

              sectionNames.forEach((secName) => {
                const secQs = shuffleArray(test.questions.filter((q) => q.section === secName));
                secQs.forEach((q) => {
                  const shuffledOpts = shuffleArray(q.options);
                  const mapForQ: Record<string, string> = {};
                  const mappedOptions = shuffledOpts.map((opt, idx) => {
                    const dKey = displayKeys[idx];
                    mapForQ[dKey] = opt.key;
                    return { key: dKey, label: opt.label };
                  });
                  optionKeyMap[q.id] = mapForQ;
                  shuffledQuestions.push({
                    id: q.id,
                    section: q.section,
                    text: q.text,
                    type: q.type,
                    selectCount: q.selectCount,
                    options: mappedOptions,
                    marks: q.marks,
                  });
                });
              });

              const attemptId = `att-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
              const startToken = crypto.randomBytes(16).toString('hex');
              const startedAtIso = new Date().toISOString();

              const assignedPrompts: Record<number, { type: 'topic' | 'readAloud'; prompt: string }> = {};
              const studentCommTasks = (test.communication?.tasks || []).map((t) => {
                let chosenPrompt = t.prompt;
                if (t.type === 'topic' && Array.isArray(t.randomTopics) && t.randomTopics.length > 0) {
                  const pool = t.randomTopics.map((s) => s.trim()).filter(Boolean);
                  if (pool.length > 0) {
                    chosenPrompt = pool[crypto.randomInt(pool.length)];
                  }
                }
                assignedPrompts[t.taskNumber] = { type: t.type, prompt: chosenPrompt };
                return {
                  taskNumber: t.taskNumber,
                  type: t.type,
                  prompt: chosenPrompt,
                  prepSeconds: t.prepSeconds,
                  maxRecordSeconds: t.maxRecordSeconds,
                };
              });

              sessions.set(startToken, {
                attemptId,
                startToken,
                testId: test.id,
                name,
                phone,
                startedAtMs: Date.now(),
                startedAtIso,
                durationMinutes: test.durationMinutes,
                used: false,
                questionOrderIds: shuffledQuestions.map((q) => q.id),
                optionKeyMap,
                taskPrompts: assignedPrompts,
              });
              persistState();

              const studentTest = sanitizeStudentTest(test);
              studentTest.communication = {
                ...test.communication,
                tasks: studentCommTasks,
              };

              return sendJson(res, 200, {
                ok: true,
                attemptId,
                startToken,
                startedAt: startedAtIso,
                test: {
                  ...studentTest,
                  questions: shuffledQuestions,
                },
              });
            }

            if (action === 'uploadRecording') {
              const session = sessions.get(body.startToken);
              if (!session || session.attemptId !== body.attemptId || session.used) {
                return sendJson(res, 403, { ok: false, error: 'Invalid or expired attempt token.' });
              }
              const test = tests.get(session.testId);
              const base64 = String(body.base64 || '');
              const approxBytes = Math.floor((base64.length * 3) / 4);
              if (approxBytes > 3 * 1024 * 1024) {
                return sendJson(res, 413, { ok: false, error: 'Audio recording exceeds 3 MB limit.' });
              }
              const taskNum = Number(body.taskNumber);
              if (taskNum !== 1 && taskNum !== 2) {
                return sendJson(res, 400, { ok: false, error: 'Invalid task number (must be 1 or 2).' });
              }
              const duplicateTaskUpload = Array.from(recordings.values()).some(
                (r) => r.attemptId === session.attemptId && r.taskNumber === taskNum && !r.deleted
              );
              if (duplicateTaskUpload) {
                return sendJson(res, 409, {
                  ok: false,
                  error: 'Recording already uploaded for this task.',
                });
              }
              const taskCfg = test?.communication.tasks.find((t) => t.taskNumber === taskNum);
              const sessionTask = session.taskPrompts?.[taskNum];
              const fileId = `dev-file-${session.attemptId}-t${taskNum}-${Date.now()}`;
              recordings.set(fileId, {
                fileId,
                attemptId: session.attemptId,
                taskNumber: taskNum,
                type:
                  sessionTask?.type ||
                  (body.taskType === 'readAloud' || body.taskType === 'topic' ? body.taskType : undefined) ||
                  taskCfg?.type ||
                  (taskNum === 1 ? 'topic' : 'topic'),
                prompt:
                  sessionTask?.prompt ||
                  (typeof body.prompt === 'string' && body.prompt.trim() ? body.prompt.trim() : '') ||
                  taskCfg?.prompt ||
                  `Task ${taskNum}`,
                mimeType: String(body.mimeType || 'audio/webm'),
                base64,
                durationSeconds: Number(body.durationSeconds || 0),
                createdAt: new Date().toISOString(),
                deleted: false,
              });
              persistState();
              return sendJson(res, 200, { ok: true, taskNumber: taskNum, fileId });
            }

            if (action === 'submit') {
              const session = sessions.get(body.startToken);
              if (!session || session.attemptId !== body.attemptId) {
                return sendJson(res, 403, { ok: false, error: 'Invalid attempt session.' });
              }
              if (session.used) {
                return sendJson(res, 409, { ok: false, error: 'This attempt was already submitted.' });
              }
              const elapsedMs = Date.now() - session.startedAtMs;
              const maxAllowedMs = (session.durationMinutes * 60 + 60) * 1000;
              if (elapsedMs > maxAllowedMs && !body.autoSubmitted) {
                return sendJson(res, 403, {
                  ok: false,
                  error: 'Submission rejected: exceeded allowed duration + 60s grace window.',
                });
              }

              session.used = true;
              const test = tests.get(session.testId)!;
              const answers = (body.answers || {}) as Record<string, string[]>;
              const timePerQ = (body.timePerQuestion || {}) as Record<string, number>;
              const violations = Array.isArray(body.violations) ? body.violations : [];

              const orderedQs = session.questionOrderIds
                .map((id) => test.questions.find((q) => q.id === id))
                .filter((q): q is QuestionItem => Boolean(q));

              let score = 0;
              let maxScore = 0;
              let correctCount = 0;
              let wrongCount = 0;
              let unansweredCount = 0;
              const qRows: StoredAttempt['questionBreakdown'] = [];
              const secStatsMap = new Map<
                string,
                { score: number; max: number; correct: number; wrong: number; unans: number; times: number[] }
              >();

              const secNames =
                test.sections.length > 0
                  ? test.sections.map((s) => s.name)
                  : Array.from(new Set(orderedQs.map((q) => q.section)));
              secNames.forEach((s) => {
                secStatsMap.set(s, { score: 0, max: 0, correct: 0, wrong: 0, unans: 0, times: [] });
              });

              orderedQs.forEach((q, idx) => {
                maxScore += q.marks;
                const mapForQ = session.optionKeyMap[q.id] || {};
                const selectedDisplay = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                const selectedOrig = Array.from(
                  new Set(selectedDisplay.map((dk) => mapForQ[dk] || dk).filter(Boolean))
                ).sort();
                const expectedOrig = [...q.correctLetters].sort();
                const isSkipped = selectedOrig.length === 0;
                const isCorrect =
                  !isSkipped &&
                  selectedOrig.length === expectedOrig.length &&
                  selectedOrig.every((val, i) => val === expectedOrig[i]);

                const marksObtained = isCorrect ? q.marks : 0;
                score += marksObtained;
                if (isSkipped) unansweredCount += 1;
                else if (isCorrect) correctCount += 1;
                else wrongCount += 1;

                const tSpent = Math.max(0, Math.round(Number(timePerQ[q.id] || 0)));
                const secEntry = secStatsMap.get(q.section) || {
                  score: 0,
                  max: 0,
                  correct: 0,
                  wrong: 0,
                  unans: 0,
                  times: [],
                };
                secEntry.score += marksObtained;
                secEntry.max += q.marks;
                if (isSkipped) secEntry.unans += 1;
                else if (isCorrect) secEntry.correct += 1;
                else secEntry.wrong += 1;
                secEntry.times.push(tSpent);
                secStatsMap.set(q.section, secEntry);

                const optByKey = new Map(q.options.map((o) => [o.key, o.label]));
                qRows.push({
                  questionNumber: idx + 1,
                  questionId: q.id,
                  section: q.section,
                  questionText: q.text,
                  type: q.type,
                  studentAnswerLabels: selectedOrig.map((k) => optByKey.get(k) || k),
                  correctAnswerLabels: expectedOrig.map((k) => optByKey.get(k) || k),
                  explanation: q.explanation,
                  marksObtained,
                  maxMarks: q.marks,
                  timeSpentSeconds: tSpent,
                  status: isSkipped ? 'Skipped' : isCorrect ? 'Correct' : 'Wrong',
                });
              });

              const sectionBreakdown = Array.from(secStatsMap.entries()).map(([section, st]) => ({
                section,
                score: st.score,
                maxScore: st.max,
                percentage: st.max > 0 ? Math.round((st.score / st.max) * 100) : 0,
                correct: st.correct,
                wrong: st.wrong,
                unanswered: st.unans,
                averageTimeSeconds:
                  st.times.length > 0
                    ? Number((st.times.reduce((a, b) => a + b, 0) / st.times.length).toFixed(1))
                    : 0,
              }));

              const sortedSecs = [...sectionBreakdown].sort((a, b) => b.percentage - a.percentage);
              const attemptedTotal = correctCount + wrongCount;
              const attemptedAccuracy =
                attemptedTotal > 0 ? Math.round((correctCount / attemptedTotal) * 100) : 0;

              const timeSorted = [...qRows].sort((a, b) => a.timeSpentSeconds - b.timeSpentSeconds);
              const reportCode = String(Math.floor(100000 + Math.random() * 900000));
              const totalTimeSeconds = Math.max(1, Math.round(elapsedMs / 1000));
              const autoSubmitted = Boolean(body.autoSubmitted);
              const autoSubmitReason = String(body.autoSubmitReason || '').trim();

              const attempt: StoredAttempt = {
                attemptId: session.attemptId,
                reportCode,
                testId: test.id,
                testTitle: test.title,
                testGroupId: test.id,
                studentName: session.name,
                phone: session.phone,
                submittedAt: new Date().toISOString(),
                totalTimeSeconds,
                allowedTimeSeconds: test.durationMinutes * 60,
                statusText: autoSubmitted
                  ? `Auto-submitted: ${autoSubmitReason || 'Proctoring rule or time limit'}`
                  : 'Submitted normally',
                autoSubmitted,
                autoSubmitReason: autoSubmitted ? autoSubmitReason : undefined,
                score,
                maxScore,
                percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
                correctCount,
                wrongCount,
                unansweredCount,
                attemptedAccuracy,
                showAnswers: test.showAnswers,
                strongestSection: sortedSecs[0]?.section,
                weakestSection: sortedSecs[sortedSecs.length - 1]?.section,
                sectionBreakdown,
                questionBreakdown: qRows,
                fastestQuestion: timeSorted[0]
                  ? { number: timeSorted[0].questionNumber, seconds: timeSorted[0].timeSpentSeconds }
                  : undefined,
                slowestQuestion: timeSorted[timeSorted.length - 1]
                  ? {
                      number: timeSorted[timeSorted.length - 1].questionNumber,
                      seconds: timeSorted[timeSorted.length - 1].timeSpentSeconds,
                    }
                  : undefined,
                warningsCount: violations.length,
                violations,
                speaking: {
                  status: 'Pending',
                  tasks: [],
                },
              };

              results.set(attempt.attemptId, attempt);
              persistState();
              return sendJson(res, 200, { ok: true, report: stripReportForStudent(attempt) });
            }

            if (action === 'lookupReport') {
              const phone = String(body.phone || '').trim();
              const reportCode = String(body.reportCode || '').trim();
              const now = Date.now();
              const history = (lookupLog.get(phone) || []).filter((ts) => now - ts < 3600 * 1000);
              if (history.length >= 5) {
                return sendJson(res, 429, {
                  ok: false,
                  error: 'Rate limit reached: maximum 5 report lookups per phone number per hour.',
                });
              }
              history.push(now);
              lookupLog.set(phone, history);

              const found = Array.from(results.values()).find(
                (r) => r.phone === phone && r.reportCode === reportCode
              );
              if (!found) {
                return sendJson(res, 404, {
                  ok: false,
                  error: 'No matching report found for this phone number and 6-digit code.',
                });
              }
              return sendJson(res, 200, { ok: true, report: stripReportForStudent(found) });
            }

            // All admin actions require adminKey === devAdminKey
            const adminKey = String(body.adminKey || '');
            if (!adminKey || adminKey !== devAdminKey) {
              return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
            }

            if (action === 'listTests') {
              const list = Array.from(tests.values()).map((t) => ({
                ...t,
                resultCount: Array.from(results.values()).filter((r) => r.testId === t.id).length,
              }));
              return sendJson(res, 200, { ok: true, tests: list });
            }

            if (action === 'getTest') {
              const test = tests.get(body.testId);
              if (!test) return sendJson(res, 404, { ok: false, error: 'Test not found.' });
              return sendJson(res, 200, {
                ok: true,
                test: {
                  ...test,
                  resultCount: Array.from(results.values()).filter((r) => r.testId === test.id).length,
                },
              });
            }

            if (action === 'saveTest') {
              const incoming = body.test as TestRecord;
              if (!incoming?.id || !incoming?.title) {
                return sendJson(res, 400, { ok: false, error: 'Test ID and title are required.' });
              }
              if (incoming.communication?.tasks?.length > 2) {
                return sendJson(res, 400, {
                  ok: false,
                  error: 'Communication section allows at most 2 tasks.',
                });
              }
              const saved: TestRecord = {
                ...incoming,
                updatedAt: new Date().toISOString(),
              };
              tests.set(saved.id, saved);
              persistState();
              return sendJson(res, 200, {
                ok: true,
                test: {
                  ...saved,
                  resultCount: Array.from(results.values()).filter((r) => r.testId === saved.id).length,
                },
              });
            }

            if (action === 'setStatus') {
              const test = tests.get(body.testId);
              if (!test) return sendJson(res, 404, { ok: false, error: 'Test not found.' });
              test.status = body.status;
              test.updatedAt = new Date().toISOString();
              persistState();
              return sendJson(res, 200, { ok: true });
            }

            if (action === 'deleteTest') {
              tests.delete(body.testId);
              persistState();
              return sendJson(res, 200, { ok: true });
            }

            if (action === 'allowRetake') {
              allowedRetakes.add(`${body.testId}::${String(body.phone || '').trim()}`);
              persistState();
              return sendJson(res, 200, { ok: true });
            }

            if (action === 'listResults') {
              const filterTestId = String(body.testId || '').trim();
              const filtered = Array.from(results.values()).filter(
                (r) => !filterTestId || r.testId === filterTestId
              );
              const summaries = filtered
                .map((r) => ({
                  attemptId: r.attemptId,
                  reportCode: r.reportCode,
                  testId: r.testId,
                  testTitle: r.testTitle,
                  studentName: r.studentName,
                  phone: r.phone,
                  submittedAt: r.submittedAt,
                  score: r.score,
                  maxScore: r.maxScore,
                  percentage: r.percentage,
                  autoSubmitted: r.autoSubmitted,
                  autoSubmitReason: r.autoSubmitReason,
                  warningsCount: r.warningsCount,
                  speakingStatus: r.speaking.status,
                  speakingScore: r.speaking.overallScore,
                }))
                .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

              const testIds = Array.from(new Set(Array.from(results.values()).map((r) => r.testId)));
              const batchSummaries: Record<string, any> = {};
              testIds.forEach((tid) => {
                batchSummaries[tid] = computeBatchSummary(tid);
              });
              return sendJson(res, 200, { ok: true, results: summaries, batchSummaries });
            }

            if (action === 'getResult') {
              const attempt = results.get(body.attemptId);
              if (!attempt) return sendJson(res, 404, { ok: false, error: 'Attempt not found.' });
              const sameTestAttempts = Array.from(results.values())
                .filter((r) => r.testId === attempt.testId)
                .sort((a, b) => b.score - a.score);
              let rank: number | undefined;
              let percentile: number | undefined;
              if (sameTestAttempts.length >= 10) {
                const idx = sameTestAttempts.findIndex((r) => r.attemptId === attempt.attemptId);
                rank = idx + 1;
                const below = sameTestAttempts.filter((r) => r.score <= attempt.score).length;
                percentile = Math.round((below / sameTestAttempts.length) * 100);
              }
              return sendJson(res, 200, {
                ok: true,
                report: {
                  ...attempt,
                  showAnswers: true,
                  rank,
                  percentile,
                  totalAttemptsForTest: sameTestAttempts.length,
                },
                batchSummary: computeBatchSummary(attempt.testId),
              });
            }

            if (action === 'listSpeakingAttempts') {
              const list = Array.from(results.values())
                .map((attempt) => {
                  const recs = Array.from(recordings.values())
                    .filter((rec) => rec.attemptId === attempt.attemptId)
                    .sort((a, b) => a.taskNumber - b.taskNumber)
                    .map((rec) => ({
                      taskNumber: rec.taskNumber,
                      type: rec.type,
                      prompt: rec.prompt,
                      fileId: rec.fileId,
                      durationSeconds: rec.durationSeconds,
                      deleted: rec.deleted,
                    }));
                  return {
                    attemptId: attempt.attemptId,
                    testId: attempt.testId,
                    testTitle: attempt.testTitle,
                    studentName: attempt.studentName,
                    phone: attempt.phone,
                    submittedAt: attempt.submittedAt,
                    status: attempt.speaking.status,
                    recordings: recs,
                    evaluation: attempt.speaking.status === 'Reviewed' ? attempt.speaking : undefined,
                  };
                })
                .filter((a) => a.recordings.length > 0)
                .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

              return sendJson(res, 200, { ok: true, attempts: list });
            }

            if (action === 'getRecording') {
              const rec = recordings.get(body.fileId);
              if (!rec || rec.deleted) {
                return sendJson(res, 404, { ok: false, error: 'Recording not found or deleted.' });
              }
              return sendJson(res, 200, {
                ok: true,
                mimeType: rec.mimeType,
                base64: rec.base64,
              });
            }

            if (action === 'saveEvaluation') {
              const attempt = results.get(body.attemptId);
              if (!attempt) return sendJson(res, 404, { ok: false, error: 'Attempt not found.' });
              const tasks = Array.isArray(body.tasks) ? body.tasks : [];
              const criteriaKeys = ['fluency', 'pronunciation', 'grammar', 'vocabulary', 'confidence', 'relevance'];
              const criteriaAverages: Record<string, number> = {};
              criteriaKeys.forEach((k) => {
                const vals = tasks.map((t: any) => Number(t.scores?.[k] || 0)).filter((v: number) => v > 0);
                criteriaAverages[k] = vals.length
                  ? Number((vals.reduce((a: number, b: number) => a + b, 0) / vals.length).toFixed(2))
                  : 0;
              });
              const evaluation = {
                status: 'Reviewed' as const,
                overallScore: Number(body.overallScore || 0),
                level: String(body.level || 'Intermediate'),
                reviewedAt: new Date().toISOString(),
                tasks,
                criteriaAverages,
              };
              attempt.speaking = evaluation;
              persistState();
              return sendJson(res, 200, { ok: true, evaluation });
            }

            if (action === 'deleteAttemptRecordings') {
              const targetAttemptId = String(body.attemptId || '').trim();
              if (!targetAttemptId && body.confirmAll !== true) {
                return sendJson(res, 400, {
                  ok: false,
                  error: 'confirmAll: true is required to delete all recordings.',
                });
              }
              let deletedCount = 0;
              recordings.forEach((rec) => {
                if ((targetAttemptId && rec.attemptId === targetAttemptId) || (!targetAttemptId && body.confirmAll === true)) {
                  if (!rec.deleted) {
                    rec.deleted = true;
                    rec.base64 = '';
                    deletedCount += 1;
                  }
                }
              });
              persistState();
              return sendJson(res, 200, { ok: true, deletedCount });
            }

            return sendJson(res, 400, { ok: false, error: 'Unknown admin action.' });
          }

          return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
        } catch (err: any) {
          return sendJson(res, 500, { ok: false, error: err?.message || 'Internal mock error' });
        }
      });
    },
  };
}
