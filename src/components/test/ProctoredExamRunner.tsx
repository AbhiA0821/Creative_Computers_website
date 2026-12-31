import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  Maximize2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { CommunicationSectionRunner } from '@/components/test/CommunicationSectionRunner';
import { QuestionTextBlock } from '@/components/test/QuestionTextBlock';
import { submitStudentAttempt } from '@/services/testApi';
import { DetailedTestReport, StudentTestPayload, ViolationEvent } from '@/types/onlineTest';
import { ProctorAiMonitor } from '@/utils/proctorAi';

interface ProctoredExamRunnerProps {
  test: StudentTestPayload;
  attemptId: string;
  startToken: string;
  startedAt: string;
  candidateName: string;
  candidatePhone: string;
  initialStream: MediaStream;
  monitor: ProctorAiMonitor;
  onComplete: (report: DetailedTestReport) => void;
}

interface PersistedRunnerState {
  initialized: boolean;
  answers: Record<string, string[]>;
  flaggedIds: string[];
  timePerQuestion: Record<string, number>;
  currentIdx: number;
  phase: 'written' | 'communication';
  violations: ViolationEvent[];
  lockedSections: string[];
  sectionSecondsLeft: Record<string, number>;
}

const MAX_WARNINGS = 3;
const DEBOUNCE_MS = 5000;

export const ProctoredExamRunner: React.FC<ProctoredExamRunnerProps> = ({
  test,
  attemptId,
  startToken,
  startedAt,
  candidateName,
  candidatePhone,
  initialStream,
  monitor,
  onComplete,
}) => {
  const storageKey = `cc_proctor_state_${attemptId}`;
  const backupKey = `cc_proctor_backup_${attemptId}`;

  const initialRestored = useMemo<PersistedRunnerState | null>(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return null;
      return JSON.parse(raw) as PersistedRunnerState;
    } catch {
      return null;
    }
  }, [storageKey]);

  const [answers, setAnswers] = useState<Record<string, string[]>>(
    () => initialRestored?.answers || {}
  );
  const [flaggedIds, setFlaggedIds] = useState<string[]>(
    () => initialRestored?.flaggedIds || []
  );
  const [timePerQuestion, setTimePerQuestion] = useState<Record<string, number>>(
    () => initialRestored?.timePerQuestion || {}
  );
  const [currentIdx, setCurrentIdx] = useState<number>(() => initialRestored?.currentIdx || 0);
  const [phase, setPhase] = useState<'written' | 'communication'>(
    () => initialRestored?.phase || 'written'
  );
  const [violations, setViolations] = useState<ViolationEvent[]>(() => {
    if (initialRestored?.initialized) {
      return [
        ...(initialRestored.violations || []),
        {
          type: 'page_refresh',
          reason: 'Page refreshed mid-test',
          timestamp: new Date().toISOString(),
        },
      ];
    }
    return [];
  });
  const [lockedSections, setLockedSections] = useState<string[]>(
    () => initialRestored?.lockedSections || []
  );

  // Per-section optional timers
  const [sectionSecondsLeft, setSectionSecondsLeft] = useState<Record<string, number>>(() => {
    if (initialRestored?.sectionSecondsLeft) return initialRestored.sectionSecondsLeft;
    const init: Record<string, number> = {};
    test.sections.forEach((sec) => {
      if (sec.minutes && sec.minutes > 0) {
        init[sec.name] = sec.minutes * 60;
      }
    });
    return init;
  });

  // Whole-test countdown computed from server startedAt + duration
  const [totalSecondsLeft, setTotalSecondsLeft] = useState<number>(() => {
    const startMs = new Date(startedAt).getTime();
    const endMs = startMs + test.durationMinutes * 60 * 1000;
    return Math.max(0, Math.round((endMs - Date.now()) / 1000));
  });

  const [stream, setStream] = useState<MediaStream>(initialStream);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => Boolean(typeof document !== 'undefined' && document.fullscreenElement)
  );
  const [warningPopup, setWarningPopup] = useState<{
    event: ViolationEvent;
    count: number;
  } | null>(() =>
    initialRestored?.initialized
      ? {
          event: {
            type: 'page_refresh',
            reason: 'Page refreshed mid-test',
            timestamp: new Date().toISOString(),
          },
          count: Math.min(MAX_WARNINGS, (initialRestored.violations?.length || 0) + 1),
        }
      : null
  );
  const [allSpeakingUploaded, setAllSpeakingUploaded] = useState(false);

  // Reconnect modal state when camera or microphone disconnects
  const [disconnectCountdown, setDisconnectCountdown] = useState<number | null>(null);
  const [reconnectError, setReconnectError] = useState('');

  // Confirmation & submission state
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showCommConfirm, setShowCommConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitLockedError, setSubmitLockedError] = useState('');
  const [pendingAutoSubmitReason, setPendingAutoSubmitReason] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream>(initialStream);
  const lastWarningTimeRef = useRef<Record<string, number>>({});
  const noFaceSinceRef = useRef<number | null>(null);
  const headTurnSinceRef = useRef<number | null>(null);
  const objectStreakRef = useRef<number>(0);
  const loudMicSinceRef = useRef<number | null>(null);
  const submittedRef = useRef<boolean>(false);

  // Keep latest state in refs for clean timers/submits without stale closures
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const timePerQRef = useRef(timePerQuestion);
  timePerQRef.current = timePerQuestion;
  const violationsRef = useRef(violations);
  violationsRef.current = violations;

  const hasCommunication = Boolean(
    test.communication?.enabled && (test.communication.tasks?.length || 0) > 0
  );

  const currentQuestion = test.questions[currentIdx];

  // Persist state in sessionStorage continuously
  useEffect(() => {
    if (submittedRef.current) return;
    try {
      const state: PersistedRunnerState = {
        initialized: true,
        answers,
        flaggedIds,
        timePerQuestion,
        currentIdx,
        phase,
        violations,
        lockedSections,
        sectionSecondsLeft,
      };
      sessionStorage.setItem(storageKey, JSON.stringify(state));
      localStorage.setItem(backupKey, JSON.stringify({ answers, timePerQuestion }));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [
    answers,
    flaggedIds,
    timePerQuestion,
    currentIdx,
    phase,
    violations,
    lockedSections,
    sectionSecondsLeft,
    storageKey,
    backupKey,
  ]);

  // Attach video stream to small camera preview
  useEffect(() => {
    streamRef.current = stream;
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  // Cleanup on unmount: stop all media tracks and release AI monitor
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      monitor.dispose();
    };
  }, [monitor]);

  const stopAllMediaAndExitFullscreen = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const executeFinalSubmit = useCallback(
    async (autoSubmitted: boolean, autoSubmitReason?: string) => {
      if (submitting || submittedRef.current) return;
      setSubmitting(true);
      setSubmitLockedError('');
      setPendingAutoSubmitReason(autoSubmitted ? autoSubmitReason || 'Auto-submitted' : null);

      try {
        const report = await submitStudentAttempt({
          testId: test.id,
          attemptId,
          startToken,
          name: candidateName,
          phone: candidatePhone,
          answers: answersRef.current,
          timePerQuestion: timePerQRef.current,
          violations: violationsRef.current,
          startedAt,
          submittedAt: new Date().toISOString(),
          autoSubmitted,
          autoSubmitReason,
        });
        submittedRef.current = true;
        try {
          sessionStorage.removeItem(storageKey);
          localStorage.removeItem(backupKey);
        } catch {}
        stopAllMediaAndExitFullscreen();
        onComplete(report);
      } catch (err: any) {
        setSubmitLockedError(
          err?.message ||
            'Could not reach the server to save your submission. Your answers are backed up locally — please click Retry Submit.'
        );
      } finally {
        setSubmitting(false);
      }
    },
    [
      attemptId,
      backupKey,
      candidateName,
      candidatePhone,
      onComplete,
      startToken,
      startedAt,
      stopAllMediaAndExitFullscreen,
      storageKey,
      submitting,
      test.id,
    ]
  );

  // Record a warning with 5-second per-type debounce; auto-submit on 3rd warning
  const recordWarning = useCallback(
    (type: string, reason: string) => {
      if (submittedRef.current || submitting || submitLockedError) return;
      const now = Date.now();
      const last = lastWarningTimeRef.current[type] || 0;
      if (now - last < DEBOUNCE_MS) return;
      lastWarningTimeRef.current[type] = now;

      const ev: ViolationEvent = {
        type,
        reason,
        timestamp: new Date(now).toISOString(),
      };

      setViolations((prev) => {
        if (prev.length >= MAX_WARNINGS) return prev;
        const next = [...prev, ev];
        if (next.length >= MAX_WARNINGS) {
          setWarningPopup(null);
          violationsRef.current = next;
          window.setTimeout(() => {
            executeFinalSubmit(true, `3 warnings reached (${reason})`);
          }, 150);
        } else {
          setWarningPopup({ event: ev, count: next.length });
        }
        return next;
      });
    },
    [executeFinalSubmit, submitLockedError, submitting]
  );

  // Trigger auto-submit if refresh caused violation #3 immediately
  useEffect(() => {
    if (violations.length >= MAX_WARNINGS && !submittedRef.current && !submitting) {
      executeFinalSubmit(true, '3 warnings reached');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Request fullscreen initially cleanly
  const enterFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    enterFullscreen();
  }, [enterFullscreen]);

  // Browser integrity listeners (tab switch, blur, fullscreen, copy/cut/paste, DevTools/shortcuts)
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        recordWarning('tab_switch', 'Switched tab or minimized browser window');
      }
    };
    const onBlur = () => {
      if (!document.hasFocus()) {
        recordWarning('window_blur', 'Browser window lost focus');
      }
    };
    const onFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (!fs && !submittedRef.current) {
        recordWarning('fullscreen_exit', 'Exited fullscreen mode');
      }
    };
    const onBlockClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      recordWarning('blocked_shortcut', `Clipboard action (${e.type}) is disabled`);
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      recordWarning('blocked_shortcut', 'Right-click is disabled during assessment');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const blockedCtrl = isCtrlOrMeta && ['c', 'v', 'x', 'u', 's', 'p'].includes(key);
      const blockedDevTools =
        e.key === 'F12' || (isCtrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key));
      const blockedPrint = e.key === 'PrintScreen';

      if (blockedCtrl || blockedDevTools || blockedPrint) {
        e.preventDefault();
        recordWarning('blocked_shortcut', `Blocked key/shortcut (${e.key})`);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('copy', onBlockClipboard);
    document.addEventListener('cut', onBlockClipboard);
    document.addEventListener('paste', onBlockClipboard);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('copy', onBlockClipboard);
      document.removeEventListener('cut', onBlockClipboard);
      document.removeEventListener('paste', onBlockClipboard);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [recordWarning]);

  // Whole-test countdown + per-question timer + optional per-section timers (paused during disconnect recovery)
  useEffect(() => {
    if (submittedRef.current || submitLockedError || disconnectCountdown !== null) return;

    const timer = window.setInterval(() => {
      setTotalSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          executeFinalSubmit(true, 'Time limit expired');
          return 0;
        }
        return prev - 1;
      });

      if (phase === 'written' && currentQuestion) {
        setTimePerQuestion((prev) => ({
          ...prev,
          [currentQuestion.id]: (prev[currentQuestion.id] || 0) + 1,
        }));

        const secName = currentQuestion.section;
        if (sectionSecondsLeft[secName] !== undefined) {
          setSectionSecondsLeft((prev) => {
            const nextVal = Math.max(0, (prev[secName] || 0) - 1);
            if (nextVal === 0 && !lockedSections.includes(secName)) {
              setLockedSections((ls) => (ls.includes(secName) ? ls : [...ls, secName]));
              // Auto-advance to first question in next unlocked section
              const nextQIdx = test.questions.findIndex(
                (q) => q.section !== secName && !lockedSections.includes(q.section)
              );
              if (nextQIdx >= 0) {
                setCurrentIdx(nextQIdx);
              } else if (hasCommunication) {
                setPhase('communication');
              } else {
                executeFinalSubmit(true, 'All section timers completed');
              }
            }
            return { ...prev, [secName]: nextVal };
          });
        }
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    currentQuestion,
    disconnectCountdown,
    executeFinalSubmit,
    hasCommunication,
    lockedSections,
    phase,
    sectionSecondsLeft,
    submitLockedError,
    test.questions,
  ]);

  // Camera AI monitoring loop every 1.5s (face count, head turn >= 5s, no face >= 5s, cell phone/book 2x in a row)
  useEffect(() => {
    if (submittedRef.current || disconnectCountdown !== null || submitLockedError) return;
    let active = true;

    const interval = window.setInterval(async () => {
      if (!active || !videoRef.current) return;
      try {
        const res = await monitor.analyzeFrame(videoRef.current, true);
        if (!active) return;
        const now = Date.now();

        if (!res.faceDetected) {
          if (noFaceSinceRef.current === null) noFaceSinceRef.current = now;
          else if (now - noFaceSinceRef.current >= 5000) {
            recordWarning('camera_no_face', 'No face detected on camera for over 5 seconds');
            noFaceSinceRef.current = now;
          }
        } else {
          noFaceSinceRef.current = null;
        }

        if (res.faceCount > 1) {
          recordWarning('camera_multiple_faces', 'Multiple faces detected in camera frame');
        }

        if (res.headTurnedAway) {
          if (headTurnSinceRef.current === null) headTurnSinceRef.current = now;
          else if (now - headTurnSinceRef.current >= 5000) {
            recordWarning('camera_head_turned', 'Face turned away from screen for over 5 seconds');
            headTurnSinceRef.current = now;
          }
        } else {
          headTurnSinceRef.current = null;
        }

        if (res.prohibitedObject && res.prohibitedConfidence >= 0.6) {
          objectStreakRef.current += 1;
          if (objectStreakRef.current >= 2) {
            recordWarning(
              'camera_prohibited_object',
              `Detected prohibited item (${res.prohibitedObject}) in frame`
            );
            objectStreakRef.current = 0;
          }
        } else {
          objectStreakRef.current = 0;
        }
      } catch {
        // Ignore single frame decode failure
      }
    }, 1500);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [disconnectCountdown, monitor, recordWarning, submitLockedError]);

  // Microphone sustained loud audio check in WRITTEN sections ONLY (8 seconds continuous)
  useEffect(() => {
    if (phase !== 'written' || !stream || stream.getAudioTracks().length === 0) return;
    if (typeof AudioContext === 'undefined' || disconnectCountdown !== null) return;

    const audioOnly = new MediaStream(stream.getAudioTracks());
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(audioOnly);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    const timer = window.setInterval(() => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
      const now = Date.now();
      if (avg > 82) {
        if (loudMicSinceRef.current === null) loudMicSinceRef.current = now;
        else if (now - loudMicSinceRef.current >= 8000) {
          recordWarning('mic_loud_noise', 'Sustained loud ambient speech/noise detected');
          loudMicSinceRef.current = now;
        }
      } else {
        loudMicSinceRef.current = null;
      }
    }, 500);

    return () => {
      window.clearInterval(timer);
      ctx.close().catch(() => {});
      loudMicSinceRef.current = null;
    };
  }, [disconnectCountdown, phase, recordWarning, stream]);

  // Camera or microphone disconnection detector -> 1 warning + 30s reconnect pause
  useEffect(() => {
    const checkTracks = () => {
      if (submittedRef.current || disconnectCountdown !== null) return;
      const vLive = stream.getVideoTracks().some((t) => t.readyState === 'live');
      const aLive = stream.getAudioTracks().some((t) => t.readyState === 'live');
      if (!vLive || !aLive) {
        recordWarning('device_disconnected', 'Camera or microphone disconnected during test');
        setDisconnectCountdown(30);
      }
    };

    const tracks = stream.getTracks();
    tracks.forEach((t) => t.addEventListener('ended', checkTracks));
    const poll = window.setInterval(checkTracks, 2000);

    return () => {
      tracks.forEach((t) => t.removeEventListener('ended', checkTracks));
      window.clearInterval(poll);
    };
  }, [disconnectCountdown, recordWarning, stream]);

  // Reconnect 30s countdown -> auto-submit if not reconnected
  useEffect(() => {
    if (disconnectCountdown === null) return;
    if (disconnectCountdown <= 0) {
      setDisconnectCountdown(null);
      executeFinalSubmit(true, 'Camera/microphone remained disconnected after 30s');
      return;
    }
    const timer = window.setTimeout(
      () => setDisconnectCountdown((c) => (c !== null ? c - 1 : null)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [disconnectCountdown, executeFinalSubmit]);

  const handleReconnectDevices = async () => {
    setReconnectError('');
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      stream.getTracks().forEach((t) => t.stop());
      setStream(nextStream);
      setDisconnectCountdown(null);
    } catch {
      setReconnectError('Permission denied or device still disconnected. Allow camera & mic and retry.');
    }
  };

  const selectOption = (qId: string, optionKey: string, type: 'single' | 'multi') => {
    if (!currentQuestion || lockedSections.includes(currentQuestion.section)) return;
    setAnswers((prev) => {
      const existing = prev[qId] || [];
      if (type === 'single') {
        return { ...prev, [qId]: [optionKey] };
      }
      const exists = existing.includes(optionKey);
      const updated = exists ? existing.filter((k) => k !== optionKey) : [...existing, optionKey];
      return { ...prev, [qId]: updated };
    });
  };

  const toggleFlag = (qId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const formatTimer = (sec: number) => {
    const s = Math.max(0, sec);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const isLowTime = totalSecondsLeft < 300;
  const sectionNames = useMemo(
    () =>
      test.sections.length > 0
        ? test.sections.map((s) => s.name)
        : Array.from(new Set(test.questions.map((q) => q.section))),
    [test.questions, test.sections]
  );

  const answeredCount = test.questions.filter((q) => (answers[q.id]?.length || 0) > 0).length;

  // Locked error fallback screen if final submit network call failed
  if (submitLockedError) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white border border-red-200 p-6 sm:p-8 shadow-lg space-y-4 text-center">
        <ShieldAlert className="w-12 h-12 text-[#D8403C] mx-auto" />
        <h2 className="font-heading text-xl font-bold text-[#0A1A3F]">
          Submission Saved Locally — Retry Required
        </h2>
        <p className="text-sm text-[#334766]">{submitLockedError}</p>
        <p className="text-xs text-[#475569]">
          Your answers are safely locked and backed up in this browser.
        </p>
        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            executeFinalSubmit(Boolean(pendingAutoSubmitReason), pendingAutoSubmitReason || undefined)
          }
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-primary-red text-sm font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${submitting ? 'animate-spin' : ''}`} />
          <span>{submitting ? 'Retrying Submit...' : 'Retry Submit'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Persistent Top Exam Header */}
      <div className="rounded-2xl bg-[#0A1A3F] text-white p-4 shadow-md border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-[#7FD8FF]">
            AI-Assisted Monitoring Active
          </p>
          <h1 className="font-heading text-base sm:text-lg font-bold text-white line-clamp-1">
            {test.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Countdown */}
          <div
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-sm font-bold border ${
              isLowTime
                ? 'bg-[#D8403C]/25 border-[#D8403C] text-[#FFD7D5]'
                : 'bg-white/10 border-white/15 text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTimer(totalSecondsLeft)}</span>
          </div>

          {/* Warnings Pill */}
          <div
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
              violations.length > 0
                ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                : 'bg-white/10 border-white/15 text-[#DCE6F7]'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>
              Warnings: {violations.length} of {MAX_WARNINGS}
            </span>
          </div>

          {/* Small Camera Preview */}
          <div className="w-20 h-12 rounded-lg overflow-hidden bg-black border border-[#29B6FF]/40 shrink-0">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
          </div>

          {typeof document !== 'undefined' && document.fullscreenEnabled && !isFullscreen && (
            <button
              type="button"
              onClick={enterFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#29B6FF] text-[#061230] text-xs font-bold"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          )}

          {phase === 'written' && hasCommunication && (
            <button
              type="button"
              onClick={() => setShowCommConfirm(true)}
              className="px-3.5 py-2 rounded-xl border border-[#29B6FF]/60 text-xs sm:text-sm font-semibold text-white hover:bg-[#29B6FF] hover:text-[#061230] transition-colors"
            >
              Speaking Section
            </button>
          )}

          <button
            type="button"
            disabled={submitting || (phase === 'communication' && !allSpeakingUploaded)}
            title={
              phase === 'communication' && !allSpeakingUploaded
                ? 'Complete and upload Task 1 & Task 2 recordings first'
                : 'Submit Test'
            }
            onClick={() => setShowSubmitConfirm(true)}
            className="px-4 py-2 rounded-xl btn-primary-red text-xs sm:text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Test
          </button>
        </div>
      </div>

      {/* WRITTEN PHASE */}
      {phase === 'written' && currentQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Question Workspace */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            {/* Section Tabs */}
            <div className="flex flex-wrap gap-2">
              {sectionNames.map((secName) => {
                const isActive = currentQuestion.section === secName;
                const isLocked = lockedSections.includes(secName);
                const secSecLeft = sectionSecondsLeft[secName];
                return (
                  <button
                    key={secName}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      const idx = test.questions.findIndex((q) => q.section === secName);
                      if (idx >= 0) setCurrentIdx(idx);
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      isLocked
                        ? 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                        : isActive
                        ? 'bg-[#0B5FB5] text-white border-[#0B5FB5]'
                        : 'bg-white text-[#0A1A3F] border-[#0B5FB5]/20 hover:bg-[#F4F8FF]'
                    }`}
                  >
                    {isLocked && <Lock className="w-3 h-3" />}
                    <span>{secName}</span>
                    {typeof secSecLeft === 'number' && (
                      <span className="font-mono text-[11px] opacity-85">
                        ({formatTimer(secSecLeft)})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Question Card (non-selectable text for protection) */}
            <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 sm:p-7 shadow-sm space-y-6 select-none">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-[#F4F8FF] text-[#0B5FB5] border border-[#0B5FB5]/20">
                    Question {currentIdx + 1} of {test.questions.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[#475569]">
                    {currentQuestion.marks} Mark{currentQuestion.marks > 1 ? 's' : ''}
                  </span>
                  {currentQuestion.type === 'multi' && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      Multi-Select{currentQuestion.selectCount ? ` (Select ${currentQuestion.selectCount})` : ''}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    flaggedIds.includes(currentQuestion.id)
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-white text-[#475569] border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{flaggedIds.includes(currentQuestion.id) ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>

              <div className="text-base sm:text-lg font-medium text-[#0A1A3F]">
                <QuestionTextBlock text={currentQuestion.text} />
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const selected = (answers[currentQuestion.id] || []).includes(opt.key);
                  const isLocked = lockedSections.includes(currentQuestion.section);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={isLocked}
                      onClick={() => selectOption(currentQuestion.id, opt.key, currentQuestion.type)}
                      role={currentQuestion.type === 'multi' ? 'checkbox' : 'radio'}
                      aria-checked={selected}
                      className={`w-full text-left rounded-xl px-4 py-3.5 border flex items-center gap-3 transition-colors ${
                        selected
                          ? 'bg-[#0B5FB5]/8 border-[#0B5FB5] text-[#0A1A3F] ring-1 ring-[#0B5FB5]'
                          : 'bg-white border-slate-200 text-[#334766] hover:border-[#0B5FB5]/40 hover:bg-[#F8FAFF]'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 flex items-center justify-center text-xs font-bold shrink-0 border ${
                          currentQuestion.type === 'multi' ? 'rounded-md' : 'rounded-full'
                        } ${
                          selected
                            ? 'bg-[#0B5FB5] text-white border-[#0B5FB5]'
                            : 'bg-slate-50 text-[#475569] border-slate-300'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="text-sm sm:text-base font-medium">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => {
                        const copy = { ...prev };
                        delete copy[currentQuestion.id];
                        return copy;
                      })
                    }
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#0A1A3F]"
                  >
                    Clear Response
                  </button>
                </div>

                {currentIdx < test.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(test.questions.length - 1, i + 1))}
                    className="px-5 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      hasCommunication ? setShowCommConfirm(true) : setShowSubmitConfirm(true)
                    }
                    className="px-5 py-2.5 rounded-xl btn-primary-red text-sm font-semibold"
                  >
                    {hasCommunication ? 'Finish Written & Go to Speaking' : 'Submit Test'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question Palette Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl bg-white border border-[#0B5FB5]/15 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-bold text-[#0A1A3F]">Question Palette</h2>
              <span className="text-xs font-semibold text-[#0B5FB5]">
                {answeredCount}/{test.questions.length} Answered
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-9 lg:grid-cols-4 xl:grid-cols-5 gap-2">
              {test.questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAns = (answers[q.id]?.length || 0) > 0;
                const isFlag = flaggedIds.includes(q.id);
                const isSecLocked = lockedSections.includes(q.section);
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={isSecLocked}
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Jump to question ${idx + 1}`}
                    className={`h-9 rounded-lg text-xs font-bold border transition-all relative ${
                      isSecLocked
                        ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed'
                        : isCurrent
                        ? 'bg-[#0A1A3F] text-white border-[#0A1A3F] ring-2 ring-[#29B6FF]'
                        : isAns
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-50 text-[#334766] border-slate-200 hover:bg-[#F4F8FF]'
                    }`}
                  >
                    {idx + 1}
                    {isFlag && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-[#475569]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300 inline-block" />
                Answered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-100 border border-slate-300 inline-block" />
                Unanswered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                Flagged
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#0A1A3F] inline-block" />
                Current
              </span>
            </div>
          </aside>
        </div>
      )}

      {/* COMMUNICATION (SPEAKING) PHASE */}
      {phase === 'communication' && hasCommunication && (
        <CommunicationSectionRunner
          config={test.communication}
          testId={test.id}
          attemptId={attemptId}
          startToken={startToken}
          stream={stream}
          submittingFinal={submitting}
          onFinalSubmit={() => setShowSubmitConfirm(true)}
          onUploadStateChange={setAllSpeakingUploaded}
        />
      )}

      {/* Reconnect Overlay on Camera/Mic Disconnection */}
      {disconnectCountdown !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061230]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-4 shadow-xl text-center">
            <AlertTriangle className="w-10 h-10 text-[#D8403C] mx-auto" />
            <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
              Device Disconnected — Test Paused
            </h3>
            <p className="text-sm text-[#334766]">
              Your camera or microphone disconnected. Reconnect within{' '}
              <strong className="font-mono text-[#D8403C]">{disconnectCountdown}s</strong> or the
              assessment will auto-submit.
            </p>
            {reconnectError && <p className="text-xs text-[#A1201D]">{reconnectError}</p>}
            <button
              type="button"
              onClick={handleReconnectDevices}
              className="w-full py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
            >
              Reconnect Camera &amp; Microphone
            </button>
          </div>
        </div>
      )}

      {/* Proceed to Communication Confirmation Dialog */}
      {showCommConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061230]/75 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-4 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
              Proceed to Communication Section?
            </h3>
            <p className="text-sm text-[#334766]">
              You have answered {answeredCount} of {test.questions.length} written questions. Once
              you enter the Communication section, written answers are finalized.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowCommConfirm(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F]"
              >
                Review Written Answers
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCommConfirm(false);
                  setPhase('communication');
                }}
                className="px-5 py-2 rounded-xl btn-primary-red text-sm font-semibold"
              >
                Continue to Speaking Tasks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Warning Popup Modal (Warnings 1 & 2 show OK button + remaining warnings; Warning 3 auto-submits directly) */}
      {warningPopup && violations.length < MAX_WARNINGS && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proctor-warning-title"
          className="fixed inset-0 z-50 bg-[#061230]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-4 shadow-2xl border-2 border-amber-400">
            <div className="flex items-center gap-3 text-amber-800">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-amber-700" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Monitoring Alert
                </p>
                <h3 id="proctor-warning-title" className="font-heading text-lg font-bold text-[#0A1A3F]">
                  Warning {warningPopup.count} of {MAX_WARNINGS}
                </h3>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-950 font-medium">
              {warningPopup.event.reason}
            </div>

            <p className="text-sm font-semibold text-[#A1201D]">
              Remaining warnings: {MAX_WARNINGS - warningPopup.count} (at {MAX_WARNINGS} warnings
              the test submits automatically).
            </p>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setWarningPopup(null);
                  enterFullscreen();
                }}
                className="px-6 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold hover:bg-[#094a8f]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Auto-Submit Overlay when 3 Warnings Reached */}
      {violations.length >= MAX_WARNINGS && submitting && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061230]/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-3 shadow-2xl text-center">
            <ShieldAlert className="w-10 h-10 text-[#D8403C] mx-auto" />
            <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
              3 of 3 Warnings Reached
            </h3>
            <p className="text-sm text-[#334766]">
              Maximum warnings reached. Submitting your assessment automatically now...
            </p>
          </div>
        </div>
      )}

      {/* Final Submit Confirmation Dialog */}
      {showSubmitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061230]/75 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5 text-[#0A1A3F]">
              <CheckCircle2 className="w-6 h-6 text-[#0B5FB5]" />
              <h3 className="font-heading text-lg font-bold">Submit Assessment?</h3>
            </div>
            <p className="text-sm text-[#334766]">
              You answered <strong>{answeredCount}</strong> of{' '}
              <strong>{test.questions.length}</strong> written questions. You cannot change answers
              after submitting.
            </p>
            {phase === 'written' && hasCommunication && (
              <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-medium text-amber-950">
                Note: The Communication (Speaking) section is not completed yet. Click{' '}
                <strong>Go to Speaking Section</strong> to record your 2 speaking tasks, or click{' '}
                <strong>Confirm Submit</strong> to submit right now.
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F]"
              >
                Cancel
              </button>
              {phase === 'written' && hasCommunication && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setShowSubmitConfirm(false);
                    setPhase('communication');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
                >
                  Go to Speaking Section
                </button>
              )}
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setShowSubmitConfirm(false);
                  executeFinalSubmit(false);
                }}
                className="px-5 py-2 rounded-xl btn-primary-red text-sm font-semibold"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
