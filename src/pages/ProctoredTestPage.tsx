import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { DeviceCheckStep } from '@/components/test/DeviceCheckStep';
import { DetailedReportView } from '@/components/test/DetailedReportView';
import { ProctoredExamRunner } from '@/components/test/ProctoredExamRunner';
import { TestRulesConsentStep } from '@/components/test/TestRulesConsentStep';
import {
  fetchStudentTest,
  getMissingTestEnvVars,
  isTestApiConfigured,
  isUsingDevMockApi,
  startStudentAttempt,
} from '@/services/testApi';
import { DetailedTestReport, StudentTestPayload } from '@/types/onlineTest';
import { ProctorAiMonitor } from '@/utils/proctorAi';

type Step = 'rules' | 'device' | 'exam' | 'result';

const ProctoredTestPage: React.FC = () => {
  const { testId = '' } = useParams<{ testId: string }>();
  const apiReady = isTestApiConfigured();
  const isDevMock = isUsingDevMockApi();
  const missingEnvVars = getMissingTestEnvVars();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [test, setTest] = useState<StudentTestPayload | null>(null);

  const [step, setStep] = useState<Step>('rules');
  const [candidate, setCandidate] = useState({ name: '', phone: '' });
  const [startingAttempt, setStartingAttempt] = useState(false);
  const [startError, setStartError] = useState('');

  const [attemptSession, setAttemptSession] = useState<{
    attemptId: string;
    startToken: string;
    startedAt: string;
    test: StudentTestPayload;
    stream: MediaStream;
    monitor: ProctorAiMonitor;
  } | null>(null);

  const [report, setReport] = useState<DetailedTestReport | null>(null);

  useEffect(() => {
    if (!apiReady || !testId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError('');

    fetchStudentTest(testId)
      .then((loaded) => {
        if (!cancelled) setTest(loaded);
      })
      .catch((err: any) => {
        if (!cancelled) setLoadError(err?.message || 'Unable to load this test.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [apiReady, testId]);

  const handleStartTest = async (resources: { stream: MediaStream; monitor: ProctorAiMonitor }) => {
    if (!test) return;
    setStartingAttempt(true);
    setStartError('');
    try {
      const started = await startStudentAttempt({
        testId: test.id,
        name: candidate.name,
        phone: candidate.phone,
      });
      setAttemptSession({
        attemptId: started.attemptId,
        startToken: started.startToken,
        startedAt: started.startedAt,
        test: started.test,
        stream: resources.stream,
        monitor: resources.monitor,
      });
      setStep('exam');
    } catch (err: any) {
      resources.stream.getTracks().forEach((t) => t.stop());
      setStartError(err?.message || 'Could not start attempt. Please check details or contact staff.');
    } finally {
      setStartingAttempt(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="site-container space-y-6">
        {isDevMock && step !== 'result' && (
          <div className="max-w-3xl mx-auto rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-900">
            Development Mock Mode Active (VITE_TEST_API_URL is unset; using local dev server simulation).
          </div>
        )}

        {!apiReady ? (
          <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-red-200 p-8 text-center space-y-4 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-[#D8403C] mx-auto" />
            <h1 className="font-heading text-2xl font-bold text-[#0A1A3F]">
              Online Test Service Not Configured
            </h1>
            <p className="text-sm text-[#334766]">
              The following required environment variable is missing for this build:
            </p>
            <ul className="inline-flex flex-wrap justify-center gap-2 text-xs font-mono text-[#A1201D]">
              {(missingEnvVars.length > 0 ? missingEnvVars : ['VITE_TEST_API_URL']).map((name) => (
                <li
                  key={name}
                  className="px-3 py-1 rounded-lg bg-red-50 border border-red-200 font-semibold"
                >
                  {name}
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#475569]">
              Add it to your hosting environment settings (without committing secrets) and redeploy,
              or contact Creative Computers for assistance.
            </p>
            <Link
              to="/"
              className="inline-flex px-5 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
            >
              Return Home
            </Link>
          </div>
        ) : loading ? (
          <div className="max-w-xl mx-auto rounded-2xl bg-white border border-[#0B5FB5]/15 p-10 text-center space-y-3 shadow-sm">
            <Loader2 className="w-8 h-8 text-[#0B5FB5] animate-spin mx-auto" />
            <p className="text-sm font-semibold text-[#0A1A3F]">Loading assessment details...</p>
          </div>
        ) : loadError || !test ? (
          <div className="max-w-xl mx-auto rounded-2xl bg-white border border-red-200 p-8 text-center space-y-4 shadow-sm">
            <AlertTriangle className="w-10 h-10 text-[#D8403C] mx-auto" />
            <h1 className="font-heading text-xl font-bold text-[#0A1A3F]">
              Unable to Open Assessment
            </h1>
            <p className="text-sm text-[#334766]">{loadError || 'Test could not be found.'}</p>
            <Link
              to="/online-tests"
              className="inline-flex px-5 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
            >
              Back to Online Tests
            </Link>
          </div>
        ) : step === 'rules' ? (
          <TestRulesConsentStep
            test={test}
            initialName={candidate.name}
            initialPhone={candidate.phone}
            onContinue={(info) => {
              setCandidate(info);
              setStartError('');
              setStep('device');
            }}
          />
        ) : step === 'device' ? (
          <DeviceCheckStep
            candidateName={candidate.name}
            starting={startingAttempt}
            startError={startError}
            onBack={() => setStep('rules')}
            onStartTest={handleStartTest}
          />
        ) : step === 'exam' && attemptSession ? (
          <ProctoredExamRunner
            test={attemptSession.test}
            attemptId={attemptSession.attemptId}
            startToken={attemptSession.startToken}
            startedAt={attemptSession.startedAt}
            candidateName={candidate.name}
            candidatePhone={candidate.phone}
            initialStream={attemptSession.stream}
            monitor={attemptSession.monitor}
            onComplete={(finalReport) => {
              setReport(finalReport);
              setAttemptSession(null);
              setStep('result');
            }}
          />
        ) : step === 'result' && report ? (
          <DetailedReportView report={report} isAdminView={false} showReportCodeHint />
        ) : null}
      </div>
    </div>
  );
};

export default ProctoredTestPage;
