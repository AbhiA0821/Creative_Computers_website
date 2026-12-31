import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Edit3,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AdminResultsTab } from '@/components/admin/AdminResultsTab';
import { AdminSpeakingTab } from '@/components/admin/AdminSpeakingTab';
import { AdminTestEditorModal } from '@/components/admin/AdminTestEditorModal';
import {
  adminAllowRetake,
  adminDeleteTest,
  adminListSpeakingAttempts,
  adminListTests,
  adminSaveTest,
  adminSetTestStatus,
  getMissingTestEnvVars,
  isTestApiConfigured,
} from '@/services/testApi';
import { AdminTestRecord, TestStatus } from '@/types/onlineTest';

type AdminTab = 'tests' | 'results' | 'speaking';

const INACTIVITY_LOCK_MS = 15 * 60 * 1000;
const COOLDOWN_SECONDS = 60;
const MAX_WRONG_ATTEMPTS = 5;

const AdminTestsPage: React.FC = () => {
  const apiReady = isTestApiConfigured();
  const missingEnvVars = getMissingTestEnvVars();

  // Passcode stored strictly in React state (never persisted)
  const [adminKey, setAdminKey] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const [activeTab, setActiveTab] = useState<AdminTab>('tests');
  const [speakingTargetAttemptId, setSpeakingTargetAttemptId] = useState<string>('');
  const [pendingSpeakingCount, setPendingSpeakingCount] = useState<number>(0);
  const [tests, setTests] = useState<AdminTestRecord[]>([]);
  const [loadingTests, setLoadingTests] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [editingTest, setEditingTest] = useState<AdminTestRecord | null | 'new'>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminTestRecord | null>(null);
  const [retakeTarget, setRetakeTarget] = useState<AdminTestRecord | null>(null);
  const [retakePhone, setRetakePhone] = useState('');

  const lastActivityRef = useRef<number>(Date.now());

  // Cooldown countdown after 5 wrong attempts
  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const t = window.setTimeout(() => setCooldownLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownLeft]);

  // 15-minute inactivity auto-lock
  useEffect(() => {
    if (!authenticated) return;
    const touch = () => {
      lastActivityRef.current = Date.now();
    };
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));

    const timer = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current >= INACTIVITY_LOCK_MS) {
        setAuthenticated(false);
        setAdminKey('');
        setAuthError('Session locked due to 15 minutes of inactivity.');
      }
    }, 15000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      window.clearInterval(timer);
    };
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || !passcodeInput.trim()) return;
    setLoggingIn(true);
    setAuthError('');

    try {
      const candidateKey = passcodeInput.trim();
      const [loaded, speakingList] = await Promise.all([
        adminListTests(candidateKey),
        adminListSpeakingAttempts(candidateKey).catch(() => []),
      ]);
      setAdminKey(candidateKey);
      setPasscodeInput('');
      setTests(loaded);
      setPendingSpeakingCount(speakingList.filter((a) => a.status === 'Pending').length);
      setAuthenticated(true);
      setWrongAttempts(0);
      lastActivityRef.current = Date.now();
    } catch (err: any) {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      if (nextWrong >= MAX_WRONG_ATTEMPTS) {
        setCooldownLeft(COOLDOWN_SECONDS);
        setWrongAttempts(0);
        setAuthError('Too many failed attempts. Please wait 60 seconds before trying again.');
      } else {
        setAuthError(err?.message || 'Unauthorized');
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const refreshTests = async (keyOverride?: string) => {
    const key = keyOverride || adminKey;
    if (!key) return;
    setLoadingTests(true);
    try {
      const loaded = await adminListTests(key);
      setTests(loaded);
    } catch (err: any) {
      setActionError(err?.message || 'Unable to load tests.');
    } finally {
      setLoadingTests(false);
    }
  };

  const handleSaveTest = async (testRecord: AdminTestRecord) => {
    const saved = await adminSaveTest(adminKey, testRecord);
    setEditingTest(null);
    setActionMessage(`Saved "${saved.title}".`);
    await refreshTests();
  };

  const handleSetStatus = async (testId: string, status: TestStatus) => {
    setActionError('');
    try {
      await adminSetTestStatus(adminKey, testId, status);
      setTests((prev) => prev.map((t) => (t.id === testId ? { ...t, status } : t)));
    } catch (err: any) {
      setActionError(err?.message || 'Failed to update status.');
    }
  };

  const handleDuplicate = async (t: AdminTestRecord) => {
    const copy: AdminTestRecord = {
      ...JSON.parse(JSON.stringify(t)),
      id: `${t.id}-copy-${Date.now().toString(36).slice(-4)}`,
      title: `${t.title} (Copy)`,
      status: 'Draft',
      resultCount: 0,
    };
    try {
      await adminSaveTest(adminKey, copy);
      setActionMessage(`Duplicated "${t.title}".`);
      await refreshTests();
    } catch (err: any) {
      setActionError(err?.message || 'Failed to duplicate test.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await adminDeleteTest(adminKey, deleteTarget.id);
      setActionMessage(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await refreshTests();
    } catch (err: any) {
      setActionError(err?.message || 'Failed to delete test.');
    }
  };

  const handleAllowRetakeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!retakeTarget || !/^[6-9]\d{9}$/.test(retakePhone.trim())) {
      setActionError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    try {
      await adminAllowRetake(adminKey, retakeTarget.id, retakePhone.trim());
      setActionMessage(
        `Retake granted for ${retakePhone.trim()} on "${retakeTarget.title}".`
      );
      setRetakePhone('');
      setRetakeTarget(null);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to grant retake.');
    }
  };

  if (!apiReady) {
    return (
      <div className="pt-28 pb-20 min-h-screen">
        <div className="site-container max-w-xl mx-auto rounded-2xl bg-white border border-red-200 p-8 text-center space-y-4 shadow-sm">
          <AlertTriangle className="w-10 h-10 text-[#D8403C] mx-auto" />
          <h1 className="font-heading text-xl font-bold text-[#0A1A3F]">
            Test Admin Service Not Configured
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
            Set <code>VITE_TEST_API_URL</code> to your Google Apps Script Web App URL in
            Cloudflare Pages / <code>.env</code> and rebuild (also ensure <code>ADMIN_KEY</code>{' '}
            is configured in Apps Script Properties).
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="pt-28 pb-20 min-h-screen">
        <div className="site-container max-w-md mx-auto">
          <form
            onSubmit={handleLogin}
            className="rounded-2xl bg-white border border-[#0B5FB5]/20 p-6 sm:p-8 shadow-md space-y-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0A1A3F] text-[#7FD8FF] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-heading text-xl font-bold text-[#0A1A3F]">
                  Test Administration
                </h1>
                <p className="text-xs text-[#475569]">Restricted to Creative Computers staff</p>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-sm font-semibold text-[#0A1A3F] mb-1.5"
              >
                Admin Passcode
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-passcode"
                  type="password"
                  value={passcodeInput}
                  disabled={cooldownLeft > 0 || loggingIn}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode"
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-[#0A1A3F] focus:outline-none focus:ring-2 focus:ring-[#29B6FF]"
                  required
                />
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-[#A1201D]"
              >
                {authError}
                {cooldownLeft > 0 ? ` (${cooldownLeft}s remaining)` : ''}
              </div>
            )}

            <button
              type="submit"
              disabled={cooldownLeft > 0 || loggingIn}
              className="w-full py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold hover:bg-[#094a8f] disabled:opacity-50"
            >
              {loggingIn
                ? 'Verifying...'
                : cooldownLeft > 0
                ? `Locked (${cooldownLeft}s)`
                : 'Sign In to Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="site-container space-y-6">
        {/* Admin Header */}
        <div className="print:hidden rounded-2xl bg-[#0A1A3F] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7FD8FF]">
              Private Staff Console
            </p>
            <h1 className="font-heading text-2xl font-extrabold text-white">
              Assessments, Results &amp; Speaking Reviews
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setAuthenticated(false);
              setAdminKey('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock Session</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="print:hidden flex flex-wrap gap-2">
          {[
            { key: 'tests' as const, label: `Tests (${tests.length})` },
            { key: 'results' as const, label: 'Results & Batch Summary' },
            {
              key: 'speaking' as const,
              label:
                pendingSpeakingCount > 0
                  ? `Speaking Reviews (${pendingSpeakingCount} Pending)`
                  : 'Speaking Reviews',
            },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setActiveTab(t.key);
                if (t.key === 'tests') refreshTests();
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                activeTab === t.key
                  ? 'bg-[#0B5FB5] text-white border-[#0B5FB5]'
                  : 'bg-white text-[#0A1A3F] border-[#0B5FB5]/20 hover:bg-[#F4F8FF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {actionError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#A1201D]">
            {actionError}
          </div>
        )}
        {actionMessage && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
            {actionMessage}
          </div>
        )}

        {/* TAB 1: TESTS */}
        {activeTab === 'tests' && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => refreshTests()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0A1A3F] hover:bg-slate-50"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingTest('new')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary-red text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Create Assessment</span>
              </button>
            </div>

            {loadingTests ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-slate-200">
                <Loader2 className="w-7 h-7 text-[#0B5FB5] animate-spin mx-auto" />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {tests.map((test) => (
                  <div
                    key={test.id}
                    className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            test.status === 'Live'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : test.status === 'Closed'
                              ? 'bg-red-50 text-[#A1201D] border-red-200'
                              : 'bg-slate-100 text-[#475569] border-slate-200'
                          }`}
                        >
                          {test.status}
                        </span>
                        <span className="font-mono text-xs text-[#475569]">/test/{test.id}</span>
                      </div>
                      <h2 className="font-heading text-lg font-bold text-[#0A1A3F]">
                        {test.title}
                      </h2>
                      <p className="text-xs text-[#475569]">
                        {test.questions.length} written questions • {test.durationMinutes} min •{' '}
                        {test.resultCount} result(s) • Show answers:{' '}
                        <strong>{test.showAnswers ? 'On' : 'Off'}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={test.status}
                        onChange={(e) => handleSetStatus(test.id, e.target.value as TestStatus)}
                        aria-label={`Set status for ${test.title}`}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0A1A3F]"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Live">Live</option>
                        <option value="Closed">Closed</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setEditingTest(test)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0A1A3F] hover:bg-slate-50"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDuplicate(test)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0A1A3F] hover:bg-slate-50"
                      >
                        <Copy className="w-3.5 h-3.5" /> Duplicate
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRetakeTarget(test);
                          setRetakePhone('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#0B5FB5]/30 text-xs font-semibold text-[#0B5FB5] hover:bg-[#F4F8FF]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Allow Retake
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(test)}
                        aria-label={`Delete ${test.title}`}
                        className="p-2 rounded-xl border border-red-200 text-[#A1201D] hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: RESULTS & BATCH SUMMARY */}
        {activeTab === 'results' && (
          <AdminResultsTab
            adminKey={adminKey}
            onReviewSpeaking={(attemptId) => {
              setSpeakingTargetAttemptId(attemptId);
              setActiveTab('speaking');
            }}
          />
        )}

        {/* TAB 3: SPEAKING REVIEWS */}
        {activeTab === 'speaking' && (
          <AdminSpeakingTab
            adminKey={adminKey}
            initialAttemptId={speakingTargetAttemptId}
            onPendingCountChange={setPendingSpeakingCount}
          />
        )}

        {/* Editor Modal */}
        {editingTest !== null && (
          <AdminTestEditorModal
            initialTest={editingTest === 'new' ? null : editingTest}
            onClose={() => setEditingTest(null)}
            onSave={handleSaveTest}
          />
        )}

        {/* Delete Test In-Page Confirmation */}
        {deleteTarget && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-[#061230]/75 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
              <h3 className="font-heading text-lg font-bold text-[#A1201D]">Delete Test?</h3>
              <p className="text-sm text-[#334766]">
                Remove <strong>{deleteTarget.title}</strong> from active tests? Existing student
                results remain stored safely.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 rounded-xl btn-primary-red text-sm font-semibold"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Allow Retake In-Page Modal */}
        {retakeTarget && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-[#061230]/75 flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleAllowRetakeSubmit}
              className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            >
              <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
                Allow One Retake
              </h3>
              <p className="text-xs text-[#475569]">
                Permit one additional attempt for a student phone number on{' '}
                <strong>{retakeTarget.title}</strong>.
              </p>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={retakePhone}
                onChange={(e) => setRetakePhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Enter 10-digit phone number"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0A1A3F]"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRetakeTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
                >
                  Allow Retake
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminTestsPage;
