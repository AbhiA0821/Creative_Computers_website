import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mic,
  Play,
  RefreshCw,
  Square,
  UploadCloud,
} from 'lucide-react';
import { uploadSpeakingRecording } from '@/services/testApi';
import { ROUND_2_RANDOM_TOPICS } from '@/config/speakingRubric';
import { CommunicationSectionConfig, CommunicationTaskConfig } from '@/types/onlineTest';
import { blobToBase64, pickSupportedAudioMimeType } from '@/utils/deviceChecks';
import { getClipFromQueue, removeClipFromQueue, saveClipToQueue } from '@/utils/recordingQueue';

interface CommunicationSectionRunnerProps {
  config: CommunicationSectionConfig;
  testId: string;
  attemptId: string;
  startToken: string;
  stream: MediaStream | null;
  submittingFinal: boolean;
  onFinalSubmit: () => void;
  onUploadStateChange?: (allUploaded: boolean) => void;
}

type TaskUploadStatus = 'pending' | 'uploading' | 'uploaded' | 'failed';

export const CommunicationSectionRunner: React.FC<CommunicationSectionRunnerProps> = ({
  config,
  testId,
  attemptId,
  startToken,
  stream,
  submittingFinal,
  onFinalSubmit,
  onUploadStateChange,
}) => {
  const tasks: CommunicationTaskConfig[] = React.useMemo(
    () =>
      config.tasks.slice(0, 2).map((t) => {
        const needsFallback =
          !t.prompt || t.prompt.includes('[Passage to be provided');
        if (!needsFallback && !(t.randomTopics && t.randomTopics.length > 0 && t.prompt === t.randomTopics[0] && t.taskNumber === 2)) {
          return t;
        }
        const pool =
          t.randomTopics && t.randomTopics.length > 0
            ? t.randomTopics
            : ROUND_2_RANDOM_TOPICS;
        // Deterministic pick per attemptId when backend didn't pre-assign a topic
        let hash = 0;
        for (let i = 0; i < attemptId.length; i++) {
          hash = (hash * 31 + attemptId.charCodeAt(i)) >>> 0;
        }
        return {
          ...t,
          type: 'topic',
          prompt: needsFallback ? pool[hash % pool.length] : t.prompt,
        };
      }),
    [attemptId, config.tasks]
  );
  const [stage, setStage] = useState<'intro' | 'mic_check' | 'task'>('intro');
  const [agreed, setAgreed] = useState(false);

  // 5-second mic test state
  const [micLevel, setMicLevel] = useState(0);
  const [micTesting, setMicTesting] = useState(false);
  const [micTestSecLeft, setMicTestSecLeft] = useState(5);
  const [micTestUrl, setMicTestUrl] = useState('');
  const [lowVolumeWarning, setLowVolumeWarning] = useState(false);

  // Task flow state
  const [taskIdx, setTaskIdx] = useState(0);
  const [taskPhase, setTaskPhase] = useState<'prep' | 'recording' | 'done'>('prep');
  const [prepLeft, setPrepLeft] = useState(tasks[0]?.prepSeconds ?? 20);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<Record<number, TaskUploadStatus>>({
    1: 'pending',
    2: 'pending',
  });
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});

  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const peakVolumeRef = useRef(0);
  const rafRef = useRef(0);
  const recordStartMsRef = useRef(0);

  const currentTask: CommunicationTaskConfig | undefined = tasks[taskIdx];

  // Attach analyser for visual mic level bar (no transcription, no warning trigger here)
  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return;
    if (typeof AudioContext === 'undefined') return;
    const audioOnlyStream = new MediaStream(stream.getAudioTracks());
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(audioOnlyStream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;
    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
      const level = Math.min(100, Math.round((avg / 90) * 100));
      if (level > peakVolumeRef.current) peakVolumeRef.current = level;
      setMicLevel(level);
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafRef.current);
      ctx.close().catch(() => {});
      audioCtxRef.current = null;
      analyserRef.current = null;
    };
  }, [stream]);

  // Cleanup test clip object URL
  useEffect(() => {
    return () => {
      if (micTestUrl) URL.revokeObjectURL(micTestUrl);
    };
  }, [micTestUrl]);

  const startFiveSecondMicTest = () => {
    if (!stream || stream.getAudioTracks().length === 0 || micTesting) return;
    const audioOnlyStream = new MediaStream(stream.getAudioTracks());
    const mimeType = pickSupportedAudioMimeType();
    const recorder = mimeType
      ? new MediaRecorder(audioOnlyStream, { mimeType, audioBitsPerSecond: 32000 })
      : new MediaRecorder(audioOnlyStream, { audioBitsPerSecond: 32000 });

    const localChunks: Blob[] = [];
    peakVolumeRef.current = 0;
    setLowVolumeWarning(false);
    if (micTestUrl) {
      URL.revokeObjectURL(micTestUrl);
      setMicTestUrl('');
    }
    setMicTesting(true);
    setMicTestSecLeft(5);

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) localChunks.push(e.data);
    };

    recorder.onstop = () => {
      setMicTesting(false);
      if (peakVolumeRef.current < 12) {
        setLowVolumeWarning(true);
      }
      const blob = new Blob(localChunks, { type: recorder.mimeType || mimeType || 'audio/webm' });
      setMicTestUrl(URL.createObjectURL(blob));
    };

    recorder.start(250);
    const countdown = window.setInterval(() => {
      setMicTestSecLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(countdown);
          if (recorder.state === 'recording') recorder.stop();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const uploadTaskClip = async (taskNum: 1 | 2) => {
    const clipId = `${attemptId}_task_${taskNum}`;
    const cached = await getClipFromQueue(clipId);
    if (!cached) return;
    const matchedTask = tasks.find((t) => t.taskNumber === taskNum);

    setUploadStatus((prev) => ({ ...prev, [taskNum]: 'uploading' }));
    setUploadErrors((prev) => ({ ...prev, [taskNum]: '' }));
    try {
      await uploadSpeakingRecording({
        testId,
        attemptId,
        startToken,
        taskNumber: taskNum,
        taskType: matchedTask?.type,
        prompt: matchedTask?.prompt,
        mimeType: cached.mimeType,
        base64: cached.base64,
        durationSeconds: cached.durationSeconds,
      });
      await removeClipFromQueue(clipId);
      setUploadStatus((prev) => ({ ...prev, [taskNum]: 'uploaded' }));
    } catch (err: any) {
      setUploadStatus((prev) => ({ ...prev, [taskNum]: 'failed' }));
      setUploadErrors((prev) => ({
        ...prev,
        [taskNum]: err?.message || 'Upload failed. Please click Retry Upload.',
      }));
    }
  };

  const stopCurrentTaskRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const beginTaskRecording = () => {
    if (!currentTask || !stream || stream.getAudioTracks().length === 0) return;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') return;

    const audioOnlyStream = new MediaStream(stream.getAudioTracks());
    const mimeType = pickSupportedAudioMimeType();
    const recorder = mimeType
      ? new MediaRecorder(audioOnlyStream, { mimeType, audioBitsPerSecond: 32000 })
      : new MediaRecorder(audioOnlyStream, { audioBitsPerSecond: 32000 });

    chunksRef.current = [];
    recordStartMsRef.current = Date.now();
    setElapsedSec(0);
    setTaskPhase('recording');

    const capturedTaskNumber = currentTask.taskNumber;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = async () => {
      const durationSeconds = Math.max(
        1,
        Math.round((Date.now() - recordStartMsRef.current) / 1000)
      );
      const finalMime = recorder.mimeType || mimeType || 'audio/webm';
      const blob = new Blob(chunksRef.current, { type: finalMime });
      if (blob.size > 3 * 1024 * 1024) {
        setUploadStatus((prev) => ({ ...prev, [capturedTaskNumber]: 'failed' }));
        setUploadErrors((prev) => ({
          ...prev,
          [capturedTaskNumber]: 'Clip exceeded 3 MB maximum limit.',
        }));
        setTaskPhase('done');
        return;
      }

      const base64 = await blobToBase64(blob);
      await saveClipToQueue({
        id: `${attemptId}_task_${capturedTaskNumber}`,
        attemptId,
        testId,
        startToken,
        taskNumber: capturedTaskNumber,
        mimeType: finalMime,
        base64,
        durationSeconds,
        createdAt: new Date().toISOString(),
      });

      setTaskPhase('done');
      await uploadTaskClip(capturedTaskNumber);
    };

    mediaRecorderRef.current = recorder;
    recorder.start(500);
  };

  // Prep countdown -> auto start recording
  useEffect(() => {
    if (stage !== 'task' || taskPhase !== 'prep' || !currentTask) return;
    if (prepLeft <= 0) {
      beginTaskRecording();
      return;
    }
    const timer = window.setTimeout(() => setPrepLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, taskPhase, prepLeft, taskIdx]);

  // Recording elapsed timer -> auto stop at maxRecordSeconds
  useEffect(() => {
    if (stage !== 'task' || taskPhase !== 'recording' || !currentTask) return;
    if (elapsedSec >= currentTask.maxRecordSeconds) {
      stopCurrentTaskRecording();
      return;
    }
    const timer = window.setTimeout(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, taskPhase, elapsedSec, taskIdx]);

  const allUploaded = tasks.every((t) => uploadStatus[t.taskNumber] === 'uploaded');

  useEffect(() => {
    onUploadStateChange?.(allUploaded);
  }, [allUploaded, onUploadStateChange]);

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5]">
            Communication Section • Staff-Evaluated
          </p>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0A1A3F]">
            Next: Communication section. Find a quiet place. Your voice will be recorded.
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {tasks.map((t, idx) => (
            <div key={t.taskNumber} className="flex items-center gap-1.5">
              <span
                className={`w-3 h-3 rounded-full ${
                  uploadStatus[t.taskNumber] === 'uploaded'
                    ? 'bg-emerald-600'
                    : stage === 'task' && taskIdx === idx
                    ? 'bg-[#0B5FB5]'
                    : 'bg-slate-300'
                }`}
              />
              <span className="text-xs font-semibold text-[#475569]">Task {t.taskNumber}</span>
            </div>
          ))}
        </div>
      </div>

      {stage === 'intro' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-4 text-sm text-[#334766] space-y-2">
            <p className="font-semibold text-[#0A1A3F]">Before Recording Starts:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>You will complete 2 short speaking tasks (Task 1 of 2 and Task 2 of 2).</li>
              <li>Each task has one attempt, with a brief preparation countdown first.</li>
              <li>Fullscreen, tab-switch, and camera monitoring stay active during this section.</li>
            </ul>
          </div>

          <label className="flex items-start gap-3 cursor-pointer rounded-xl bg-slate-50 border border-slate-200 p-4">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0B5FB5]"
            />
            <span className="text-sm text-[#0A1A3F]">
              My voice will be recorded and stored privately by Creative Computers. Staff will listen
              to it to evaluate my communication skills. It will be deleted after{' '}
              {config.retentionDays} days.
            </span>
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!agreed}
              onClick={() => setStage('mic_check')}
              className="px-6 py-3 rounded-xl btn-primary-red text-sm font-semibold disabled:opacity-50"
            >
              Proceed to Microphone Check
            </button>
          </div>
        </div>
      )}

      {stage === 'mic_check' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0A1A3F] flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#0B5FB5]" />
                <span>Live Microphone Meter</span>
              </span>
              <span className="text-xs font-mono text-[#475569]">{micLevel}%</span>
            </div>
            <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-[#0B5FB5] transition-all duration-100"
                style={{ width: `${micLevel}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={micTesting}
                onClick={startFiveSecondMicTest}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold disabled:opacity-60"
              >
                <Mic className="w-4 h-4" />
                <span>
                  {micTesting ? `Recording Test Clip (${micTestSecLeft}s)...` : 'Record 5-Second Test'}
                </span>
              </button>
              {micTestUrl && (
                <div className="flex items-center gap-2">
                  <Play className="w-4 h-4 text-emerald-700" />
                  <audio controls src={micTestUrl} className="h-9" />
                </div>
              )}
            </div>

            {lowVolumeWarning && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  Low microphone input detected. Please speak slightly louder or move closer to the mic.
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!micTestUrl || micTesting}
              onClick={() => {
                setTaskIdx(0);
                setTaskPhase('prep');
                setPrepLeft(tasks[0]?.prepSeconds ?? 20);
                setStage('task');
              }}
              className="px-6 py-3 rounded-xl btn-primary-red text-sm font-semibold disabled:opacity-50"
            >
              Start Task 1 of {tasks.length}
            </button>
          </div>
        </div>
      )}

      {stage === 'task' && currentTask && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#0A1A3F] text-white text-xs font-bold">
              Task {currentTask.taskNumber} of {tasks.length} •{' '}
              {currentTask.type === 'readAloud' ? 'Read Aloud' : 'Speak on Topic'}
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              Prep: {currentTask.prepSeconds}s • Max Record: {currentTask.maxRecordSeconds}s
            </span>
          </div>

          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/20 p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5]">Prompt</p>
            <p className="text-base sm:text-lg font-semibold text-[#0A1A3F] leading-relaxed">
              {currentTask.prompt}
            </p>
          </div>

          {taskPhase === 'prep' && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-amber-900">
                Preparation time remaining: <strong className="font-mono text-lg">{prepLeft}s</strong>
              </p>
              <button
                type="button"
                onClick={beginTaskRecording}
                className="px-4 py-2 rounded-xl bg-[#D8403C] text-white text-xs font-semibold"
              >
                Start Recording Now
              </button>
            </div>
          )}

          {taskPhase === 'recording' && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#A1201D]">
                  <span className="w-3 h-3 rounded-full bg-[#D8403C] animate-pulse" />
                  Recording Task {currentTask.taskNumber}...
                </span>
                <span className="font-mono text-sm font-bold text-[#0A1A3F]">
                  {elapsedSec}s / {currentTask.maxRecordSeconds}s
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-red-200 overflow-hidden">
                <div
                  className="h-full bg-[#D8403C] transition-all duration-100"
                  style={{ width: `${micLevel}%` }}
                />
              </div>
              <button
                type="button"
                onClick={stopCurrentTaskRecording}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1A3F] text-white text-sm font-semibold"
              >
                <Square className="w-4 h-4" />
                <span>Stop &amp; Save Task {currentTask.taskNumber}</span>
              </button>
            </div>
          )}

          {taskPhase === 'done' && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0A1A3F]">
                  Task {currentTask.taskNumber} Upload Status
                </span>
                {uploadStatus[currentTask.taskNumber] === 'uploading' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5FB5]">
                    <Loader2 className="w-4 h-4 animate-spin" /> Uploading clip...
                  </span>
                )}
                {uploadStatus[currentTask.taskNumber] === 'uploaded' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" /> Uploaded securely
                  </span>
                )}
                {uploadStatus[currentTask.taskNumber] === 'failed' && (
                  <button
                    type="button"
                    onClick={() => uploadTaskClip(currentTask.taskNumber)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D8403C] text-white text-xs font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retry Upload
                  </button>
                )}
              </div>
              {uploadErrors[currentTask.taskNumber] && (
                <p className="text-xs text-[#A1201D]">{uploadErrors[currentTask.taskNumber]}</p>
              )}

              {taskIdx < tasks.length - 1 && uploadStatus[currentTask.taskNumber] === 'uploaded' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = taskIdx + 1;
                      setTaskIdx(nextIdx);
                      setTaskPhase('prep');
                      setPrepLeft(tasks[nextIdx]?.prepSeconds ?? 20);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold"
                  >
                    Continue to Task {tasks[taskIdx + 1].taskNumber} of {tasks.length}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Upload Summary + Final Submit Button */}
          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3 text-xs">
              {tasks.map((t) => (
                <span
                  key={t.taskNumber}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-semibold ${
                    uploadStatus[t.taskNumber] === 'uploaded'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-[#475569] border-slate-200'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Task {t.taskNumber}: {uploadStatus[t.taskNumber]}
                </span>
              ))}
            </div>

            {taskIdx === tasks.length - 1 && taskPhase === 'done' && (
              <button
                type="button"
                disabled={!allUploaded || submittingFinal}
                onClick={onFinalSubmit}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-primary-red text-sm font-semibold disabled:opacity-50"
              >
                {submittingFinal && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {submittingFinal ? 'Submitting Assessment...' : 'Submit Final Assessment'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
