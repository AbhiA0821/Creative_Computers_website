export type TestMode = 'proctored' | 'external';
export type TestStatus = 'Draft' | 'Live' | 'Closed';
export type QuestionType = 'single' | 'multi';

export interface TestSectionConfig {
  id: string;
  name: string;
  minutes?: number;
}

export interface CommunicationTaskConfig {
  taskNumber: 1 | 2;
  type: 'topic' | 'readAloud';
  prompt: string;
  randomTopics?: string[];
  prepSeconds: number;
  maxRecordSeconds: number;
}

export interface CommunicationSectionConfig {
  enabled: boolean;
  title: string;
  retentionDays: number;
  tasks: CommunicationTaskConfig[];
}

export interface QuestionOption {
  key: string;
  label: string;
}

export interface StudentQuestion {
  id: string;
  section: string;
  text: string;
  type: QuestionType;
  selectCount?: number;
  options: QuestionOption[];
  marks: number;
}

export interface AdminQuestion extends StudentQuestion {
  correctLetters: string[];
  explanation?: string;
}

export interface OnlineTestDirectoryItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  mode: TestMode;
  isActive: boolean;
  durationMinutes: number;
  questionCount?: number;
  externalUrl?: string;
}

export interface StudentTestPayload {
  id: string;
  title: string;
  instructions: string[];
  durationMinutes: number;
  showAnswers: boolean;
  sections: TestSectionConfig[];
  questions: StudentQuestion[];
  communication: CommunicationSectionConfig;
}

export interface AdminTestRecord {
  id: string;
  title: string;
  instructions: string[];
  durationMinutes: number;
  showAnswers: boolean;
  status: TestStatus;
  sections: TestSectionConfig[];
  questions: AdminQuestion[];
  communication: CommunicationSectionConfig;
  resultCount: number;
  updatedAt: string;
}

export interface ViolationEvent {
  type: string;
  reason: string;
  timestamp: string;
}

export interface QuestionReportRow {
  questionNumber: number;
  questionId: string;
  section: string;
  questionText: string;
  type: QuestionType;
  studentAnswerLabels: string[];
  correctAnswerLabels?: string[];
  explanation?: string;
  marksObtained: number;
  maxMarks: number;
  timeSpentSeconds: number;
  status: 'Correct' | 'Wrong' | 'Skipped';
}

export interface SectionReportRow {
  section: string;
  score: number;
  maxScore: number;
  percentage: number;
  correct: number;
  wrong: number;
  unanswered: number;
  averageTimeSeconds: number;
}

export type SpeakingCriterionKey =
  | 'fluency'
  | 'pronunciation'
  | 'grammar'
  | 'vocabulary'
  | 'confidence'
  | 'relevance';

export interface SpeakingTaskReview {
  taskNumber: 1 | 2;
  type: 'topic' | 'readAloud';
  prompt: string;
  scores: Record<SpeakingCriterionKey, number>;
  averageScore: number;
  comment: string;
}

export interface SpeakingEvaluationReport {
  status: 'Pending' | 'Reviewed';
  overallScore?: number;
  level?: string;
  reviewedAt?: string;
  tasks: SpeakingTaskReview[];
  criteriaAverages?: Record<SpeakingCriterionKey, number>;
}

export interface DetailedTestReport {
  attemptId: string;
  reportCode: string;
  testId: string;
  testTitle: string;
  testGroupId?: string;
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
  rank?: number;
  percentile?: number;
  totalAttemptsForTest?: number;
  strongestSection?: string;
  weakestSection?: string;
  sectionBreakdown: SectionReportRow[];
  questionBreakdown: QuestionReportRow[];
  fastestQuestion?: { number: number; seconds: number };
  slowestQuestion?: { number: number; seconds: number };
  warningsCount: number;
  violations: ViolationEvent[];
  speaking: SpeakingEvaluationReport;
}

export interface AdminResultSummary {
  attemptId: string;
  reportCode: string;
  testId: string;
  testTitle: string;
  studentName: string;
  phone: string;
  submittedAt: string;
  score: number;
  maxScore: number;
  percentage: number;
  autoSubmitted: boolean;
  autoSubmitReason?: string;
  warningsCount: number;
  speakingStatus: 'Pending' | 'Reviewed';
  speakingScore?: number;
}

export interface AdminSpeakingAttempt {
  attemptId: string;
  testId: string;
  testTitle: string;
  studentName: string;
  phone: string;
  submittedAt: string;
  status: 'Pending' | 'Reviewed';
  recordings: Array<{
    taskNumber: 1 | 2;
    type: 'topic' | 'readAloud';
    prompt: string;
    fileId: string;
    durationSeconds: number;
    deleted?: boolean;
  }>;
  evaluation?: SpeakingEvaluationReport;
}

export interface BatchSummaryData {
  testId: string;
  testTitle: string;
  attempts: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  maxScore: number;
  sectionAverages: Array<{ section: string; averagePercentage: number }>;
  questionStats: Array<{
    questionId: string;
    number: number;
    section: string;
    questionText: string;
    accuracyPercent: number;
    wrongCount: number;
    averageTimeSeconds: number;
  }>;
}
