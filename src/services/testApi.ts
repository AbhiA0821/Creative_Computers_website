import { siteConfig } from '@/config/siteConfig';
import {
  AdminResultSummary,
  AdminSpeakingAttempt,
  AdminTestRecord,
  BatchSummaryData,
  DetailedTestReport,
  SpeakingEvaluationReport,
  SpeakingTaskReview,
  StudentTestPayload,
  TestStatus,
  ViolationEvent,
} from '@/types/onlineTest';

const CONFIGURED_URL = (siteConfig.onlineTests.apiEndpoint || '').trim();

export const REQUIRED_TEST_ENV_VARS = ['VITE_TEST_API_URL'] as const;

export function getMissingTestEnvVars(): string[] {
  const missing: string[] = [];
  if (!CONFIGURED_URL) {
    missing.push('VITE_TEST_API_URL');
  }
  return missing;
}

export function getResolvedTestApiUrl(): string {
  if (CONFIGURED_URL) return CONFIGURED_URL;
  if (import.meta.env.DEV) return '/__dev_test_api';
  return '';
}

export function isTestApiConfigured(): boolean {
  return Boolean(getResolvedTestApiUrl());
}

export function isUsingDevMockApi(): boolean {
  return !CONFIGURED_URL && import.meta.env.DEV;
}

export class TestApiError extends Error {
  status?: number;
  code?: string;
  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'TestApiError';
    this.status = status;
    this.code = code;
  }
}

async function fetchJsonWithTimeout<T>(url: string, init: RequestInit, timeoutMs = 20000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.ok === false) {
      const msg = (data && typeof data.error === 'string' && data.error) || `Request failed (${res.status})`;
      throw new TestApiError(msg, res.status, data?.code);
    }
    return data as T;
  } catch (err) {
    if (err instanceof TestApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new TestApiError('Request timed out. Please check your connection and try again.');
    }
    throw new TestApiError('Network error while contacting the test server. Please retry.');
  } finally {
    window.clearTimeout(timer);
  }
}

function getEndpointOrThrow(): string {
  const url = getResolvedTestApiUrl();
  if (!url) {
    throw new TestApiError(
      'Test service is not configured (VITE_TEST_API_URL is missing). Please contact Creative Computers.'
    );
  }
  return url;
}

async function postAction<T>(payload: Record<string, unknown>, timeoutMs = 25000): Promise<T> {
  const baseUrl = getEndpointOrThrow();
  return fetchJsonWithTimeout<T>(
    baseUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload),
    },
    timeoutMs
  );
}

// ---------------- Student Endpoints ----------------

export async function fetchStudentTest(testId: string): Promise<StudentTestPayload> {
  const baseUrl = getEndpointOrThrow();
  const sep = baseUrl.includes('?') ? '&' : '?';
  const url = `${baseUrl}${sep}action=test&id=${encodeURIComponent(testId)}`;
  const data = await fetchJsonWithTimeout<{ ok: true; test: StudentTestPayload }>(url, {
    method: 'GET',
  });
  return data.test;
}

export async function startStudentAttempt(params: {
  testId: string;
  name: string;
  phone: string;
}): Promise<{
  attemptId: string;
  startToken: string;
  startedAt: string;
  test: StudentTestPayload;
}> {
  return postAction({
    action: 'start',
    testId: params.testId,
    name: params.name.trim(),
    phone: params.phone.trim(),
  });
}

export async function uploadSpeakingRecording(params: {
  testId: string;
  attemptId: string;
  startToken: string;
  taskNumber: 1 | 2;
  taskType?: 'topic' | 'readAloud';
  prompt?: string;
  mimeType: string;
  base64: string;
  durationSeconds: number;
}): Promise<{ ok: true; taskNumber: 1 | 2; fileId: string }> {
  return postAction(
    {
      action: 'uploadRecording',
      testId: params.testId,
      attemptId: params.attemptId,
      startToken: params.startToken,
      taskNumber: params.taskNumber,
      taskType: params.taskType,
      prompt: params.prompt,
      mimeType: params.mimeType,
      base64: params.base64,
      durationSeconds: params.durationSeconds,
    },
    45000
  );
}

export async function submitStudentAttempt(params: {
  testId: string;
  attemptId: string;
  startToken: string;
  name: string;
  phone: string;
  answers: Record<string, string[]>;
  timePerQuestion: Record<string, number>;
  violations: ViolationEvent[];
  startedAt: string;
  submittedAt: string;
  autoSubmitted: boolean;
  autoSubmitReason?: string;
}): Promise<DetailedTestReport> {
  const data = await postAction<{ ok: true; report: DetailedTestReport }>(
    {
      action: 'submit',
      testId: params.testId,
      attemptId: params.attemptId,
      startToken: params.startToken,
      name: params.name.trim(),
      phone: params.phone.trim(),
      answers: params.answers,
      timePerQuestion: params.timePerQuestion,
      violations: params.violations,
      startedAt: params.startedAt,
      submittedAt: params.submittedAt,
      autoSubmitted: params.autoSubmitted,
      autoSubmitReason: params.autoSubmitReason || '',
    },
    30000
  );
  return data.report;
}

export async function lookupStudentReport(params: {
  phone: string;
  reportCode: string;
}): Promise<DetailedTestReport> {
  const data = await postAction<{ ok: true; report: DetailedTestReport }>({
    action: 'lookupReport',
    phone: params.phone.trim(),
    reportCode: params.reportCode.trim(),
  });
  return data.report;
}

// ---------------- Admin Endpoints ----------------

export async function adminListTests(adminKey: string): Promise<AdminTestRecord[]> {
  const data = await postAction<{ ok: true; tests: AdminTestRecord[] }>({
    action: 'listTests',
    adminKey,
  });
  return data.tests;
}

export async function adminGetTest(adminKey: string, testId: string): Promise<AdminTestRecord> {
  const data = await postAction<{ ok: true; test: AdminTestRecord }>({
    action: 'getTest',
    adminKey,
    testId,
  });
  return data.test;
}

export async function adminSaveTest(
  adminKey: string,
  test: AdminTestRecord
): Promise<AdminTestRecord> {
  const data = await postAction<{ ok: true; test: AdminTestRecord }>({
    action: 'saveTest',
    adminKey,
    test,
  });
  return data.test;
}

export async function adminSetTestStatus(
  adminKey: string,
  testId: string,
  status: TestStatus
): Promise<void> {
  await postAction({ action: 'setStatus', adminKey, testId, status });
}

export async function adminDeleteTest(adminKey: string, testId: string): Promise<void> {
  await postAction({ action: 'deleteTest', adminKey, testId });
}

export async function adminAllowRetake(
  adminKey: string,
  testId: string,
  phone: string
): Promise<void> {
  await postAction({ action: 'allowRetake', adminKey, testId, phone: phone.trim() });
}

export async function adminListResults(
  adminKey: string,
  testId?: string
): Promise<{
  results: AdminResultSummary[];
  batchSummaries: Record<string, BatchSummaryData>;
}> {
  return postAction({ action: 'listResults', adminKey, testId: testId || '' });
}

export async function adminGetResult(
  adminKey: string,
  attemptId: string
): Promise<{
  report: DetailedTestReport;
  batchSummary?: BatchSummaryData;
}> {
  return postAction({ action: 'getResult', adminKey, attemptId });
}

export async function adminListSpeakingAttempts(
  adminKey: string
): Promise<AdminSpeakingAttempt[]> {
  const data = await postAction<{ ok: true; attempts: AdminSpeakingAttempt[] }>({
    action: 'listSpeakingAttempts',
    adminKey,
  });
  return data.attempts;
}

export async function adminGetRecording(
  adminKey: string,
  fileId: string
): Promise<{ mimeType: string; base64: string }> {
  return postAction(
    {
      action: 'getRecording',
      adminKey,
      fileId,
    },
    35000
  );
}

export async function adminSaveEvaluation(params: {
  adminKey: string;
  attemptId: string;
  tasks: SpeakingTaskReview[];
  overallScore: number;
  level: string;
}): Promise<SpeakingEvaluationReport> {
  const data = await postAction<{ ok: true; evaluation: SpeakingEvaluationReport }>({
    action: 'saveEvaluation',
    adminKey: params.adminKey,
    attemptId: params.attemptId,
    tasks: params.tasks,
    overallScore: params.overallScore,
    level: params.level,
  });
  return data.evaluation;
}

export async function adminDeleteAttemptRecordings(
  adminKey: string,
  attemptId?: string,
  confirmAll?: boolean
): Promise<{ deletedCount: number }> {
  const cleanAttemptId = attemptId?.trim() || '';
  if (!cleanAttemptId && confirmAll !== true) {
    throw new TestApiError('Attempt ID or confirmAll: true is required to delete recordings.');
  }
  return postAction({
    action: 'deleteAttemptRecordings',
    adminKey,
    ...(cleanAttemptId ? { attemptId: cleanAttemptId } : {}),
    confirmAll: Boolean(confirmAll),
  });
}
