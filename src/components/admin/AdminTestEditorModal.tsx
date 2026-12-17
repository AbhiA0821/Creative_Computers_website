import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Eye,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { QuestionTextBlock } from '@/components/test/QuestionTextBlock';
import {
  DEFAULT_RECORDING_RETENTION_DAYS,
  ROUND_2_RANDOM_TOPICS,
} from '@/config/speakingRubric';
import { AdminQuestion, AdminTestRecord } from '@/types/onlineTest';
import { parseBulkQuestionsTsv } from '@/utils/bulkTsvParser';

interface AdminTestEditorModalProps {
  initialTest: AdminTestRecord | null;
  onClose: () => void;
  onSave: (test: AdminTestRecord) => Promise<void>;
}

const LETTERS: string[] = ['A', 'B', 'C', 'D', 'E', 'F'];

function makeEmptyTest(): AdminTestRecord {
  const slug = `test-${Date.now().toString(36)}`;
  return {
    id: slug,
    title: '',
    instructions: [
      'Keep your camera and microphone active throughout the assessment.',
      'Stay in fullscreen mode and avoid switching tabs.',
    ],
    durationMinutes: 30,
    showAnswers: false,
    status: 'Draft',
    sections: [{ id: 'sec-1', name: 'General' }],
    questions: [],
    communication: {
      enabled: true,
      title: 'Communication (Speaking) Assessment',
      retentionDays: DEFAULT_RECORDING_RETENTION_DAYS,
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
          prompt: ROUND_2_RANDOM_TOPICS[0],
          randomTopics: [...ROUND_2_RANDOM_TOPICS],
          prepSeconds: 20,
          maxRecordSeconds: 60,
        },
      ],
    },
    resultCount: 0,
    updatedAt: new Date().toISOString(),
  };
}

export const AdminTestEditorModal: React.FC<AdminTestEditorModalProps> = ({
  initialTest,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<AdminTestRecord>(() => {
    if (!initialTest) return makeEmptyTest();
    const cloned = JSON.parse(JSON.stringify(initialTest)) as AdminTestRecord;
    if (cloned.communication?.tasks) {
      cloned.communication.tasks = cloned.communication.tasks.map((t) =>
        t.taskNumber === 2 && t.prompt.includes('[Passage to be provided')
          ? {
              ...t,
              type: 'topic',
              prompt: ROUND_2_RANDOM_TOPICS[0],
              randomTopics: [...ROUND_2_RANDOM_TOPICS],
              maxRecordSeconds: 60,
            }
          : t
      );
    }
    return cloned;
  });
  const [instructionsText, setInstructionsText] = useState(
    () => (initialTest?.instructions || draft.instructions).join('\n')
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Sub-modals: Bulk TSV Paste & Student View Preview
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkTsvText, setBulkTsvText] = useState('');
  const [showStudentPreview, setShowStudentPreview] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewAnswers, setPreviewAnswers] = useState<Record<string, string[]>>({});

  const parsedBulk = useMemo(
    () =>
      parseBulkQuestionsTsv(
        bulkTsvText,
        draft.questions.map((q) => q.text)
      ),
    [bulkTsvText, draft.questions]
  );

  // Duplicate question warning tracker across current editor
  const duplicateQuestionIds = useMemo(() => {
    const counts = new Map<string, number>();
    draft.questions.forEach((q) => {
      const norm = q.text.toLowerCase().replace(/\s+/g, ' ').trim();
      if (norm) counts.set(norm, (counts.get(norm) || 0) + 1);
    });
    return new Set(
      draft.questions
        .filter((q) => {
          const norm = q.text.toLowerCase().replace(/\s+/g, ' ').trim();
          return (counts.get(norm) || 0) > 1;
        })
        .map((q) => q.id)
    );
  }, [draft.questions]);

  const addSection = () => {
    setDraft((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { id: `sec-${Date.now().toString(36)}`, name: `Section ${prev.sections.length + 1}` },
      ],
    }));
  };

  const updateSection = (idx: number, patch: Partial<{ name: string; minutes?: number }>) => {
    setDraft((prev) => {
      const nextSections = prev.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s));
      return { ...prev, sections: nextSections };
    });
  };

  const removeSection = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  const addQuestion = () => {
    const defaultSec = draft.sections[0]?.name || 'General';
    const nextQ: AdminQuestion = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      section: defaultSec,
      text: '',
      type: 'single',
      options: [
        { key: 'A', label: '' },
        { key: 'B', label: '' },
        { key: 'C', label: '' },
        { key: 'D', label: '' },
      ],
      correctLetters: ['A'],
      marks: 1,
      explanation: '',
    };
    setDraft((prev) => ({ ...prev, questions: [...prev.questions, nextQ] }));
  };

  const updateQuestion = (qId: string, updater: (q: AdminQuestion) => AdminQuestion) => {
    setDraft((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => (q.id === qId ? updater(q) : q)),
    }));
  };

  const moveQuestion = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= draft.questions.length) return;
    setDraft((prev) => {
      const next = [...prev.questions];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, questions: next };
    });
  };

  const duplicateQuestion = (idx: number) => {
    setDraft((prev) => {
      const orig = prev.questions[idx];
      if (!orig) return prev;
      const copy: AdminQuestion = {
        ...JSON.parse(JSON.stringify(orig)),
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = [...prev.questions];
      next.splice(idx + 1, 0, copy);
      return { ...prev, questions: next };
    });
  };

  const importValidBulkRows = () => {
    const valid = parsedBulk
      .filter((r) => r.errors.length === 0 && r.question)
      .map((r) => r.question!);
    if (valid.length === 0) return;

    setDraft((prev) => {
      const existingNames = new Set(prev.sections.map((s) => s.name));
      const newSections = [...prev.sections];
      valid.forEach((q) => {
        if (!existingNames.has(q.section)) {
          existingNames.add(q.section);
          newSections.push({
            id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: q.section,
          });
        }
      });
      return {
        ...prev,
        sections: newSections,
        questions: [...prev.questions, ...valid],
      };
    });
    setBulkTsvText('');
    setShowBulkPaste(false);
  };

  const validateAndSave = async () => {
    setSaveError('');
    if (!draft.id.trim() || !draft.title.trim()) {
      setSaveError('Test ID and Test Title are required.');
      return;
    }
    if (draft.durationMinutes < 1) {
      setSaveError('Duration must be at least 1 minute.');
      return;
    }
    if (draft.questions.length === 0) {
      setSaveError('Add at least one written question before saving.');
      return;
    }

    for (let i = 0; i < draft.questions.length; i++) {
      const q = draft.questions[i];
      if (!q.text.trim()) {
        setSaveError(`Question #${i + 1}: question text cannot be empty.`);
        return;
      }
      const nonEmptyOpts = q.options.filter((o) => o.label.trim().length > 0);
      if (nonEmptyOpts.length < 2 || nonEmptyOpts.length > 6) {
        setSaveError(`Question #${i + 1}: requires between 2 and 6 non-empty options.`);
        return;
      }
      if (q.correctLetters.length === 0) {
        setSaveError(`Question #${i + 1}: select at least one correct option.`);
        return;
      }
      if (q.marks <= 0) {
        setSaveError(`Question #${i + 1}: marks must be greater than 0.`);
        return;
      }
    }

    if (draft.communication.enabled && draft.communication.tasks.length > 2) {
      setSaveError('Communication section supports at most 2 speaking tasks.');
      return;
    }

    const cleaned: AdminTestRecord = {
      ...draft,
      id: draft.id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      title: draft.title.trim(),
      instructions: instructionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      communication: {
        ...draft.communication,
        tasks: draft.communication.tasks.map((t) => {
          const cleanTopics = t.randomTopics
            ?.map((line) => line.trim())
            .filter(Boolean);
          return {
            ...t,
            prompt: t.prompt.trim() || (cleanTopics?.[0] ?? ''),
            randomTopics:
              t.type === 'topic' && cleanTopics && cleanTopics.length > 0
                ? cleanTopics
                : undefined,
          };
        }),
      },
      questions: draft.questions.map((q) => {
        const validOpts = q.options
          .filter((o) => o.label.trim().length > 0)
          .map((o, idx) => ({ key: LETTERS[idx], label: o.label.trim() }));
        const validKeys = new Set(validOpts.map((o) => o.key));
        const cleanCorrect = q.correctLetters.filter((k) => validKeys.has(k));
        return {
          ...q,
          options: validOpts,
          correctLetters: cleanCorrect,
          type: cleanCorrect.length > 1 ? 'multi' : q.type,
          selectCount: cleanCorrect.length > 1 ? cleanCorrect.length : undefined,
        };
      }),
    };

    setSaving(true);
    try {
      await onSave(cleaned);
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save test.');
    } finally {
      setSaving(false);
    }
  };

  const hasReadAloudPlaceholder =
    draft.communication.enabled &&
    draft.communication.tasks.some((t) => t.prompt.includes('[Passage to be provided'));

  return (
    <div className="fixed inset-0 z-50 bg-[#061230]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#0A1A3F] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7FD8FF]">
              {initialTest ? 'Edit Assessment' : 'Create Assessment'}
            </p>
            <h2 className="font-heading text-lg font-bold">
              {draft.title || 'Untitled Assessment'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={draft.questions.length === 0}
              onClick={() => {
                setPreviewIdx(0);
                setPreviewAnswers({});
                setShowStudentPreview(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold disabled:opacity-40"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Student View</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close test editor"
              className="p-1.5 rounded-lg hover:bg-white/15"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Editor Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {saveError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-[#A1201D]"
            >
              {saveError}
            </div>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#475569] mb-1">
                Test ID (URL slug)
              </label>
              <input
                type="text"
                value={draft.id}
                disabled={Boolean(initialTest)}
                onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-[#0A1A3F] disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#475569] mb-1">
                Test Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Creative Computers Aptitude & Technical Test"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#475569] mb-1">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={1}
                value={draft.durationMinutes}
                onChange={(e) =>
                  setDraft({ ...draft, durationMinutes: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div>
              <label className="block text-xs font-bold uppercase text-[#475569] mb-1">
                Instructions (One Per Line)
              </label>
              <textarea
                rows={3}
                value={instructionsText}
                onChange={(e) => setInstructionsText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
              />
            </div>

            <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-4 space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm font-bold text-[#0A1A3F]">Show Answers After Submit</span>
                <input
                  type="checkbox"
                  checked={draft.showAnswers}
                  onChange={(e) => setDraft({ ...draft, showAnswers: e.target.checked })}
                  className="h-4 w-4 rounded text-[#0B5FB5]"
                />
              </label>
              <p className="text-xs text-[#475569]">
                When disabled, students see their scores and section breakdown without revealing
                the answer key.
              </p>
            </div>
          </div>

          {/* Written Sections */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-sm font-bold text-[#0A1A3F]">
                Written Sections (Fixed Display Order)
              </h3>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F4F8FF] text-[#0B5FB5] text-xs font-semibold border border-[#0B5FB5]/20"
              >
                <Plus className="w-3.5 h-3.5" /> Add Section
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {draft.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 p-2.5"
                >
                  <input
                    type="text"
                    value={sec.name}
                    onChange={(e) => updateSection(idx, { name: e.target.value })}
                    placeholder="Section name"
                    className="flex-1 min-w-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-[#0A1A3F]"
                  />
                  <input
                    type="number"
                    min={0}
                    value={sec.minutes || ''}
                    onChange={(e) =>
                      updateSection(idx, {
                        minutes: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Min"
                    title="Optional section timer (minutes)"
                    className="w-14 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-[#0A1A3F]"
                  />
                  {draft.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSection(idx)}
                      aria-label="Remove section"
                      className="p-1 text-[#A1201D] hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Communication Section Config (max 2 tasks) */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.communication.enabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      communication: { ...draft.communication, enabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 rounded text-[#0B5FB5]"
                />
                <span className="font-heading text-sm font-bold text-[#0A1A3F]">
                  Include Communication (Speaking) Section (Exactly 2 Tasks, Staff-Evaluated)
                </span>
              </label>

              {draft.communication.enabled && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#475569] font-semibold">Retention Days:</span>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={draft.communication.retentionDays}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        communication: {
                          ...draft.communication,
                          retentionDays: Math.max(1, Number(e.target.value) || 90),
                        },
                      })
                    }
                    className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs font-mono text-[#0A1A3F]"
                  />
                </div>
              )}
            </div>

            {hasReadAloudPlaceholder && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Task 2 prompt still contains the administrator placeholder passage. Replace
                  &ldquo;[Passage to be provided by the administrator]&rdquo; with your approved reading passage.
                </span>
              </div>
            )}

            {draft.communication.enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.communication.tasks.slice(0, 2).map((task, idx) => {
                  const usingRandom = Boolean(task.randomTopics && task.randomTopics.length > 0);
                  return (
                    <div
                      key={task.taskNumber}
                      className="rounded-xl bg-[#F8FAFF] border border-[#0B5FB5]/15 p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0B5FB5]">
                        <span>
                          Round {task.taskNumber} (
                          {task.type === 'readAloud' ? 'Read Aloud' : 'Speak on Topic'})
                        </span>
                        <div className="flex items-center gap-2 text-[#475569]">
                          <select
                            value={task.type}
                            onChange={(e) => {
                              const nextType = e.target.value as 'topic' | 'readAloud';
                              const nextTasks = draft.communication.tasks.map((t, i) =>
                                i === idx
                                  ? {
                                      ...t,
                                      type: nextType,
                                      randomTopics:
                                        nextType === 'readAloud' ? undefined : t.randomTopics,
                                    }
                                  : t
                              );
                              setDraft({
                                ...draft,
                                communication: { ...draft.communication, tasks: nextTasks },
                              });
                            }}
                            aria-label={`Task ${task.taskNumber} type`}
                            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0A1A3F]"
                          >
                            <option value="topic">Speak on Topic</option>
                            <option value="readAloud">Read Aloud</option>
                          </select>
                          <span>Prep: {task.prepSeconds}s</span>
                          <span>•</span>
                          <span>Max: {task.maxRecordSeconds}s</span>
                        </div>
                      </div>

                      {task.type === 'topic' && (
                        <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1A3F] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={usingRandom}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              const nextPool = checked
                                ? task.randomTopics && task.randomTopics.length > 0
                                  ? task.randomTopics
                                  : [...ROUND_2_RANDOM_TOPICS]
                                : undefined;
                              const nextTasks = draft.communication.tasks.map((t, i) =>
                                i === idx
                                  ? {
                                      ...t,
                                      randomTopics: nextPool,
                                      prompt: nextPool ? nextPool[0] : t.prompt,
                                    }
                                  : t
                              );
                              setDraft({
                                ...draft,
                                communication: { ...draft.communication, tasks: nextTasks },
                              });
                            }}
                            className="h-3.5 w-3.5 rounded text-[#0B5FB5]"
                          />
                          <span>Pick random topic per student (one per line below)</span>
                        </label>
                      )}

                      {usingRandom ? (
                        <textarea
                          rows={4}
                          value={(task.randomTopics || []).join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value.split('\n');
                            const cleaned = lines.map((l) => l.trim()).filter(Boolean);
                            const nextTasks = draft.communication.tasks.map((t, i) =>
                              i === idx
                                ? {
                                    ...t,
                                    randomTopics: lines,
                                    prompt: cleaned[0] || t.prompt,
                                  }
                                : t
                            );
                            setDraft({
                              ...draft,
                              communication: { ...draft.communication, tasks: nextTasks },
                            });
                          }}
                          placeholder="Enter one speaking topic per line..."
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0A1A3F]"
                        />
                      ) : (
                        <textarea
                          rows={3}
                          value={task.prompt}
                          onChange={(e) => {
                            const nextTasks = draft.communication.tasks.map((t, i) =>
                              i === idx ? { ...t, prompt: e.target.value } : t
                            );
                            setDraft({
                              ...draft,
                              communication: { ...draft.communication, tasks: nextTasks },
                            });
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-[#0A1A3F]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Written Questions Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <h3 className="font-heading text-base font-bold text-[#0A1A3F]">
              Written Questions ({draft.questions.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowBulkPaste((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B5FB5]/30 text-xs font-semibold text-[#0B5FB5] hover:bg-[#F4F8FF]"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Paste from Spreadsheet (TSV)</span>
              </button>
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B5FB5] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </button>
            </div>
          </div>

          {/* Bulk TSV Paste Box */}
          {showBulkPaste && (
            <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/25 p-4 space-y-3">
              <p className="text-xs font-bold text-[#0A1A3F]">
                Paste tab-separated rows: section | question | optionA | optionB | optionC | optionD | correctLetters | marks | explanation
              </p>
              <textarea
                rows={5}
                value={bulkTsvText}
                onChange={(e) => setBulkTsvText(e.target.value)}
                placeholder="Reasoning & Aptitude	Find the next number...	24	32	30	36	B	1	Each doubles"
                className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono text-[#0A1A3F]"
              />
              {parsedBulk.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white max-h-56">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[#475569]">
                      <tr>
                        <th className="p-2">Row</th>
                        <th className="p-2">Section</th>
                        <th className="p-2">Question</th>
                        <th className="p-2">Type</th>
                        <th className="p-2">Correct</th>
                        <th className="p-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedBulk.map((row) => (
                        <tr key={row.rowIndex} className="border-b border-slate-100">
                          <td className="p-2 font-mono">{row.rowIndex}</td>
                          <td className="p-2">{row.section || '—'}</td>
                          <td className="p-2 max-w-[240px] truncate">
                            {row.question?.text || 'Invalid row'}
                          </td>
                          <td className="p-2">{row.question?.type || '—'}</td>
                          <td className="p-2 font-mono">
                            {row.question?.correctLetters.join(',') || '—'}
                          </td>
                          <td className="p-2">
                            {row.errors.length > 0 ? (
                              <span className="text-[#A1201D] font-semibold">
                                {row.errors[0]}
                              </span>
                            ) : row.isDuplicateWarning ? (
                              <span className="text-amber-700 font-semibold">
                                Duplicate warning (will import)
                              </span>
                            ) : (
                              <span className="text-emerald-700 font-semibold">Ready</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBulkPaste(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#0A1A3F]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!parsedBulk.some((r) => r.errors.length === 0)}
                  onClick={importValidBulkRows}
                  className="px-4 py-1.5 rounded-lg bg-[#0B5FB5] text-white text-xs font-semibold disabled:opacity-40"
                >
                  Import {parsedBulk.filter((r) => r.errors.length === 0).length} Valid Questions
                </button>
              </div>
            </div>
          )}

          {/* Question Cards */}
          <div className="space-y-4">
            {draft.questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0A1A3F] text-white text-xs font-bold">
                      Q{idx + 1}
                    </span>
                    <select
                      value={q.section}
                      onChange={(e) =>
                        updateQuestion(q.id, (prev) => ({ ...prev, section: e.target.value }))
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-[#0A1A3F]"
                    >
                      {draft.sections.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={q.type}
                      onChange={(e) =>
                        updateQuestion(q.id, (prev) => ({
                          ...prev,
                          type: e.target.value as 'single' | 'multi',
                          correctLetters:
                            e.target.value === 'single'
                              ? prev.correctLetters.slice(0, 1)
                              : prev.correctLetters,
                        }))
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-[#0A1A3F]"
                    >
                      <option value="single">Single Choice</option>
                      <option value="multi">Multi Choice (Exact Set)</option>
                    </select>
                    <label className="inline-flex items-center gap-1 text-xs text-[#475569]">
                      Marks:
                      <input
                        type="number"
                        min={1}
                        value={q.marks}
                        onChange={(e) =>
                          updateQuestion(q.id, (prev) => ({
                            ...prev,
                            marks: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                        className="w-12 rounded border border-slate-300 px-1.5 py-0.5 text-xs text-[#0A1A3F]"
                      />
                    </label>
                    {duplicateQuestionIds.has(q.id) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                        <AlertTriangle className="w-3 h-3" /> Duplicate text
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveQuestion(idx, -1)}
                      aria-label="Move question up"
                      className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.questions.length - 1}
                      onClick={() => moveQuestion(idx, 1)}
                      aria-label="Move question down"
                      className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateQuestion(idx)}
                      aria-label="Duplicate question"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-[#0B5FB5]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          questions: prev.questions.filter((item) => item.id !== q.id),
                        }))
                      }
                      aria-label="Delete question"
                      className="p-1.5 rounded-lg hover:bg-red-50 text-[#A1201D]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={q.text}
                  onChange={(e) =>
                    updateQuestion(q.id, (prev) => ({ ...prev, text: e.target.value }))
                  }
                  placeholder="Question text (use new lines for code snippets)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = q.correctLetters.includes(opt.key);
                    return (
                      <div key={opt.key} className="flex items-center gap-2">
                        <input
                          type={q.type === 'multi' ? 'checkbox' : 'radio'}
                          name={`correct-${q.id}`}
                          checked={isCorrect}
                          onChange={() =>
                            updateQuestion(q.id, (prev) => {
                              if (prev.type === 'single') {
                                return { ...prev, correctLetters: [opt.key] };
                              }
                              const exists = prev.correctLetters.includes(opt.key);
                              return {
                                ...prev,
                                correctLetters: exists
                                  ? prev.correctLetters.filter((k) => k !== opt.key)
                                  : [...prev.correctLetters, opt.key],
                              };
                            })
                          }
                          title="Mark as correct option"
                          className="h-4 w-4 text-emerald-600"
                        />
                        <span className="text-xs font-bold text-[#475569] w-4">{opt.key}</span>
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) =>
                            updateQuestion(q.id, (prev) => ({
                              ...prev,
                              options: prev.options.map((o, i) =>
                                i === optIdx ? { ...o, label: e.target.value } : o
                              ),
                            }))
                          }
                          placeholder={`Option ${opt.key}`}
                          className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-[#0A1A3F]"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {q.options.length < 6 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateQuestion(q.id, (prev) => ({
                          ...prev,
                          options: [
                            ...prev.options,
                            { key: LETTERS[prev.options.length], label: '' },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-[#0B5FB5] hover:underline"
                    >
                      + Add Option ({LETTERS[q.options.length]})
                    </button>
                  )}
                  <input
                    type="text"
                    value={q.explanation || ''}
                    onChange={(e) =>
                      updateQuestion(q.id, (prev) => ({ ...prev, explanation: e.target.value }))
                    }
                    placeholder="Optional explanation (shown when Show Answers is enabled)"
                    className="flex-1 min-w-[220px] rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#475569]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 flex items-center justify-between gap-4">
          <span className="text-xs text-[#475569]">
            Total Marks: <strong>{draft.questions.reduce((acc, q) => acc + q.marks, 0)}</strong>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={validateAndSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary-red text-sm font-semibold disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Assessment'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Student-View Preview (no proctoring, nothing saved) */}
      {showStudentPreview && draft.questions[previewIdx] && (
        <div className="fixed inset-0 z-[60] bg-[#061230]/85 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5FB5]">
                  Student Preview Mode (No Proctoring • Nothing Saved)
                </span>
                <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
                  {draft.title} — Q{previewIdx + 1} of {draft.questions.length}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentPreview(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-base font-medium text-[#0A1A3F]">
                <QuestionTextBlock text={draft.questions[previewIdx].text} />
              </div>

              <div className="space-y-2">
                {draft.questions[previewIdx].options
                  .filter((o) => o.label.trim())
                  .map((o) => {
                    const q = draft.questions[previewIdx];
                    const selected = (previewAnswers[q.id] || []).includes(o.key);
                    return (
                      <button
                        key={o.key}
                        type="button"
                        onClick={() =>
                          setPreviewAnswers((prev) => {
                            const cur = prev[q.id] || [];
                            if (q.type === 'single') return { ...prev, [q.id]: [o.key] };
                            return {
                              ...prev,
                              [q.id]: cur.includes(o.key)
                                ? cur.filter((k) => k !== o.key)
                                : [...cur, o.key],
                            };
                          })
                        }
                        className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm flex items-center gap-3 ${
                          selected
                            ? 'bg-[#0B5FB5]/10 border-[#0B5FB5] text-[#0A1A3F] font-semibold'
                            : 'border-slate-200 text-[#334766]'
                        }`}
                      >
                        <span className="font-bold">{o.key}.</span>
                        <span>{o.label}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="flex justify-between pt-3 border-t border-slate-200">
              <button
                type="button"
                disabled={previewIdx === 0}
                onClick={() => setPreviewIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={previewIdx >= draft.questions.length - 1}
                onClick={() => setPreviewIdx((i) => Math.min(draft.questions.length - 1, i + 1))}
                className="px-4 py-2 rounded-xl bg-[#0B5FB5] text-white text-xs font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
