import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  SPEAKING_RUBRIC_CRITERIA,
  getSpeakingLevelLabel,
} from '@/config/speakingRubric';
import {
  adminDeleteAttemptRecordings,
  adminGetRecording,
  adminListSpeakingAttempts,
  adminSaveEvaluation,
} from '@/services/testApi';
import {
  AdminSpeakingAttempt,
  SpeakingCriterionKey,
  SpeakingTaskReview,
} from '@/types/onlineTest';

interface AdminSpeakingTabProps {
  adminKey: string;
  initialAttemptId?: string;
  onPendingCountChange?: (pendingCount: number) => void;
}

const DEFAULT_SCORES: Record<SpeakingCriterionKey, number> = {
  fluency: 3,
  pronunciation: 3,
  grammar: 3,
  vocabulary: 3,
  confidence: 3,
  relevance: 3,
};

function computeTaskAverage(scores: Record<SpeakingCriterionKey, number>): number {
  const vals = SPEAKING_RUBRIC_CRITERIA.map((c) => scores[c.key] || 0);
  const sum = vals.reduce((a, b) => a + b, 0);
  return Number((sum / vals.length).toFixed(2));
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

const TaskAudioPlayer: React.FC<{
  adminKey: string;
  fileId: string;
  deleted?: boolean;
  fallbackDurationSeconds?: number;
}> = ({ adminKey, fileId, deleted, fallbackDurationSeconds = 0 }) => {
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState<1 | 1.5>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(fallbackDurationSeconds);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const loadAudio = async () => {
    if (audioUrl || deleted) return;
    setLoading(true);
    setError('');
    try {
      const data = await adminGetRecording(adminKey, fileId);
      const binStr = atob(data.base64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/webm' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (err: any) {
      setError(err?.message || 'Unable to load audio clip.');
    } finally {
      setLoading(false);
    }
  };

  if (deleted) {
    return (
      <div className="rounded-xl bg-slate-100 border border-slate-200 px-3 py-2 text-xs text-[#475569]">
        Audio clip deleted per retention policy.
      </div>
    );
  }

  if (!audioUrl) {
    return (
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={loadAudio}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0B5FB5] text-white text-xs font-semibold"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          <span>{loading ? 'Loading Clip...' : 'Load Recording'}</span>
        </button>
        {error && <p className="text-xs text-[#A1201D]">{error}</p>}
      </div>
    );
  }

  const safeDuration =
    Number.isFinite(duration) && duration > 0 ? duration : fallbackDurationSeconds || 1;

  return (
    <div className="rounded-xl bg-[#0A1A3F] text-white p-3 space-y-2">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => {
          const d = audioRef.current?.duration;
          if (typeof d === 'number' && Number.isFinite(d) && d > 0) {
            setDuration(d);
          } else if (fallbackDurationSeconds > 0) {
            setDuration(fallbackDurationSeconds);
          }
        }}
        onEnded={() => setPlaying(false)}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (!audioRef.current) return;
            if (playing) {
              audioRef.current.pause();
              setPlaying(false);
            } else {
              audioRef.current.playbackRate = rate;
              audioRef.current.play().catch(() => {});
              setPlaying(true);
            }
          }}
          className="w-8 h-8 rounded-full bg-[#29B6FF] text-[#061230] flex items-center justify-center shrink-0"
          aria-label={playing ? 'Pause recording' : 'Play recording'}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <input
          type="range"
          min={0}
          max={safeDuration}
          step={0.1}
          value={Math.min(currentTime, safeDuration)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (audioRef.current) audioRef.current.currentTime = val;
            setCurrentTime(val);
          }}
          aria-label="Seek recording"
          className="flex-1 accent-[#29B6FF]"
        />

        <span className="font-mono text-[11px] text-[#DCE6F7]">
          {Math.round(currentTime)}s / {Math.round(safeDuration)}s
        </span>

        <button
          type="button"
          onClick={() => {
            const nextRate = rate === 1 ? 1.5 : 1;
            setRate(nextRate);
            if (audioRef.current) audioRef.current.playbackRate = nextRate;
          }}
          className="px-2 py-1 rounded-md bg-white/15 text-[11px] font-bold"
        >
          {rate}x
        </button>
      </div>
    </div>
  );
};

export const AdminSpeakingTab: React.FC<AdminSpeakingTabProps> = ({
  adminKey,
  initialAttemptId,
  onPendingCountChange,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState<AdminSpeakingAttempt[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Reviewed'>('All');
  const [search, setSearch] = useState('');

  const [selectedId, setSelectedId] = useState<string>('');
  const [taskReviews, setTaskReviews] = useState<SpeakingTaskReview[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const [confirmDeleteRecordings, setConfirmDeleteRecordings] = useState(false);
  const [confirmDeleteAttemptId, setConfirmDeleteAttemptId] = useState<string | null>(null);
  const [deletingRecordings, setDeletingRecordings] = useState(false);

  const loadAttempts = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminListSpeakingAttempts(adminKey);
      setAttempts(list);
      onPendingCountChange?.(list.filter((a) => a.status === 'Pending').length);
      if (initialAttemptId) {
        const matched = list.find((a) => a.attemptId === initialAttemptId);
        if (matched) {
          selectAttempt(matched);
          return;
        }
      }
      if (list.length > 0 && !selectedId) {
        selectAttempt(list[0]);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load speaking attempts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttempts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey, initialAttemptId]);

  const selectAttempt = (att: AdminSpeakingAttempt) => {
    setSelectedId(att.attemptId);
    setSaveMessage('');
    if (att.evaluation?.tasks?.length) {
      setTaskReviews(JSON.parse(JSON.stringify(att.evaluation.tasks)));
    } else {
      setTaskReviews(
        att.recordings.slice(0, 2).map((rec) => ({
          taskNumber: rec.taskNumber,
          type: rec.type,
          prompt: rec.prompt,
          scores: { ...DEFAULT_SCORES },
          averageScore: 3,
          comment: '',
        }))
      );
    }
  };

  const pendingAttempts = useMemo(
    () => attempts.filter((a) => a.status === 'Pending'),
    [attempts]
  );

  const filteredAttempts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (q && !`${a.studentName} ${a.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [attempts, search, statusFilter]);

  const selectedAttempt = attempts.find((a) => a.attemptId === selectedId) || null;

  const overallSpeakingScore = useMemo(() => {
    if (taskReviews.length === 0) return 0;
    const sum = taskReviews.reduce((acc, t) => acc + computeTaskAverage(t.scores), 0);
    return Number((sum / taskReviews.length).toFixed(2));
  }, [taskReviews]);

  const overallLevel = getSpeakingLevelLabel(overallSpeakingScore);

  const handleSaveEvaluation = async () => {
    if (!selectedAttempt) return;
    setSaving(true);
    setSaveMessage('');
    setError('');
    try {
      const prepared = taskReviews.map((t) => ({
        ...t,
        averageScore: computeTaskAverage(t.scores),
      }));
      const saved = await adminSaveEvaluation({
        adminKey,
        attemptId: selectedAttempt.attemptId,
        tasks: prepared,
        overallScore: overallSpeakingScore,
        level: overallLevel,
      });
      setAttempts((prev) => {
        const next = prev.map((a) =>
          a.attemptId === selectedAttempt.attemptId
            ? { ...a, status: 'Reviewed' as const, evaluation: saved }
            : a
        );
        onPendingCountChange?.(next.filter((a) => a.status === 'Pending').length);
        return next;
      });
      setSaveMessage('Evaluation saved and published to candidate report.');
    } catch (err: any) {
      setError(err?.message || 'Failed to save speaking evaluation.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportSpeakingCsv = () => {
    const headers = [
      'Attempt ID',
      'Student Name',
      'Phone',
      'Test Title',
      'Submitted At',
      'Status',
      'Overall Speaking Score',
      'Level',
      'Task 1 Comment',
      'Task 2 Comment',
    ];
    const rows = attempts.map((a) => [
      a.attemptId,
      a.studentName,
      a.phone,
      a.testTitle,
      a.submittedAt,
      a.status,
      a.evaluation?.overallScore ?? 'Pending',
      a.evaluation?.level ?? 'Pending',
      a.evaluation?.tasks?.[0]?.comment || '',
      a.evaluation?.tasks?.[1]?.comment || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `speaking-evaluations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteRecordingsNow = async () => {
    setDeletingRecordings(true);
    setError('');
    try {
      const res = await adminDeleteAttemptRecordings(adminKey, undefined, true);
      setSaveMessage(`Deleted ${res.deletedCount} stored audio recording(s).`);
      setConfirmDeleteRecordings(false);
      await loadAttempts();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete recordings.');
    } finally {
      setDeletingRecordings(false);
    }
  };

  const handleDeleteAttemptRecordingsNow = async () => {
    if (!confirmDeleteAttemptId) return;
    setDeletingRecordings(true);
    setError('');
    try {
      const res = await adminDeleteAttemptRecordings(adminKey, confirmDeleteAttemptId);
      setSaveMessage(`Deleted ${res.deletedCount} recording(s) for attempt ${confirmDeleteAttemptId}.`);
      setConfirmDeleteAttemptId(null);
      await loadAttempts();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete attempt recordings.');
    } finally {
      setDeletingRecordings(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-10 text-center">
        <Loader2 className="w-7 h-7 text-[#0B5FB5] animate-spin mx-auto mb-2" />
        <p className="text-sm text-[#475569]">Loading speaking recordings queue...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#A1201D]"
        >
          {error}
        </div>
      )}

      {/* Top Controls */}
      <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
            Pending Reviews: {pendingAttempts.length}
          </span>
          <button
            type="button"
            onClick={loadAttempts}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0A1A3F] hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          {pendingAttempts.length > 0 && (
            <button
              type="button"
              onClick={() => selectAttempt(pendingAttempts[0])}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B5FB5] text-white text-xs font-semibold"
            >
              <span>Next Pending</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportSpeakingCsv}
            disabled={attempts.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-[#0A1A3F] disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Evaluations CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteRecordings(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#A1201D]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Recordings Now</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#0B5FB5]/15 p-4 space-y-3 shadow-sm">
          <div className="relative">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or phone..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs text-[#0A1A3F]"
            />
          </div>

          <div className="flex gap-1.5">
            {(['All', 'Pending', 'Reviewed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${
                  statusFilter === st
                    ? 'bg-[#0A1A3F] text-white border-[#0A1A3F]'
                    : 'bg-slate-50 text-[#475569] border-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {filteredAttempts.length === 0 ? (
              <p className="text-xs text-[#475569] py-6 text-center">No speaking recordings found.</p>
            ) : (
              filteredAttempts.map((att) => (
                <button
                  key={att.attemptId}
                  type="button"
                  onClick={() => selectAttempt(att)}
                  className={`w-full text-left rounded-xl p-3 border transition-colors ${
                    selectedId === att.attemptId
                      ? 'bg-[#F4F8FF] border-[#0B5FB5] ring-1 ring-[#0B5FB5]'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#0A1A3F] truncate">
                      {att.studentName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        att.status === 'Reviewed'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {att.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] font-mono mt-0.5">{att.phone}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Evaluator */}
        <div className="lg:col-span-8 space-y-5">
          {!selectedAttempt ? (
            <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-10 text-center text-sm text-[#475569]">
              <Mic className="w-8 h-8 text-[#0B5FB5] mx-auto mb-2" />
              Select a student recording from the left to evaluate.
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
                    {selectedAttempt.studentName} ({selectedAttempt.phone})
                  </h3>
                  <p className="text-xs text-[#475569]">{selectedAttempt.testTitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="rounded-xl bg-[#0A1A3F] text-white px-4 py-2 text-xs font-bold">
                    Overall: {overallSpeakingScore} / 5 • {overallLevel}
                  </div>
                  {selectedAttempt.recordings.some((r) => !r.deleted) && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAttemptId(selectedAttempt.attemptId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#A1201D] hover:bg-red-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Clips</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Rubric Scale Descriptors Reference */}
              <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5] mb-2">
                  Standard Rubric Guide (1 = Needs Practice, 3 = Competent, 5 = Strong)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-[#334766]">
                  {SPEAKING_RUBRIC_CRITERIA.map((c) => (
                    <div key={c.key} className="bg-white rounded-lg p-2 border border-slate-200">
                      <strong className="text-[#0A1A3F]">{c.label}:</strong>{' '}
                      <span>1: {c.descriptors[1]} | 3: {c.descriptors[3]} | 5: {c.descriptors[5]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Task Cards */}
              {taskReviews.map((review, idx) => {
                const rec = selectedAttempt.recordings.find(
                  (r) => r.taskNumber === review.taskNumber
                );
                const taskAvg = computeTaskAverage(review.scores);
                return (
                  <div
                    key={review.taskNumber}
                    className="rounded-xl border border-slate-200 p-4 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5]">
                        Round {review.taskNumber} (
                        {review.type === 'readAloud' ? 'Read Aloud' : 'Topic'})
                        {rec?.durationSeconds ? ` • ${rec.durationSeconds}s clip` : ''}
                      </span>
                      <span className="text-xs font-bold text-[#0A1A3F]">
                        Task Average: {taskAvg} / 5
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-[#0A1A3F] bg-slate-50 rounded-lg p-3 border border-slate-200">
                      {review.prompt}
                    </p>

                    {rec && (
                      <TaskAudioPlayer
                        key={`${selectedAttempt.attemptId}-${rec.fileId}`}
                        adminKey={adminKey}
                        fileId={rec.fileId}
                        deleted={rec.deleted}
                        fallbackDurationSeconds={rec.durationSeconds}
                      />
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {SPEAKING_RUBRIC_CRITERIA.map((c) => (
                        <div key={c.key} className="space-y-1">
                          <label className="block text-xs font-semibold text-[#0A1A3F]">
                            {c.label}
                          </label>
                          <select
                            value={review.scores[c.key]}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setTaskReviews((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, scores: { ...item.scores, [c.key]: val } }
                                    : item
                                )
                              );
                            }}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-[#0A1A3F]"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n} / 5
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Evaluator Comment
                      </label>
                      <textarea
                        rows={2}
                        value={review.comment}
                        onChange={(e) => {
                          const txt = e.target.value;
                          setTaskReviews((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, comment: txt } : item))
                          );
                        }}
                        placeholder="Constructive staff feedback..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-[#0A1A3F]"
                      />
                    </div>
                  </div>
                );
              })}

              {saveMessage && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saveMessage}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveEvaluation}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl btn-primary-red text-sm font-semibold disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {selectedAttempt.status === 'Reviewed' ? 'Update Evaluation' : 'Save & Mark Reviewed'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Single Attempt Recordings Confirmation Dialog */}
      {confirmDeleteAttemptId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061230]/75 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-[#A1201D]">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-heading text-lg font-bold">Delete Attempt Audio Clips?</h3>
            </div>
            <p className="text-sm text-[#334766]">
              This deletes stored speaking recordings for attempt{' '}
              <strong className="font-mono text-xs">{confirmDeleteAttemptId}</strong> while
              preserving written scores and staff rubric comments.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingRecordings}
                onClick={() => setConfirmDeleteAttemptId(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingRecordings}
                onClick={handleDeleteAttemptRecordingsNow}
                className="px-4 py-2 rounded-xl btn-primary-red text-sm font-semibold"
              >
                {deletingRecordings ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Recordings Confirmation Dialog */}
      {confirmDeleteRecordings && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061230]/75 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-[#A1201D]">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-heading text-lg font-bold">Delete All Stored Audio Clips?</h3>
            </div>
            <p className="text-sm text-[#334766]">
              This immediately deletes stored speaking audio clips and marks rows as Deleted while
              preserving written scores and staff rubric comments.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingRecordings}
                onClick={() => setConfirmDeleteRecordings(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingRecordings}
                onClick={handleDeleteRecordingsNow}
                className="px-4 py-2 rounded-xl btn-primary-red text-sm font-semibold"
              >
                {deletingRecordings ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
