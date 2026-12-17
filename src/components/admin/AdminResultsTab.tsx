import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { DetailedReportView } from '@/components/test/DetailedReportView';
import { adminGetResult, adminListResults } from '@/services/testApi';
import { AdminResultSummary, BatchSummaryData, DetailedTestReport } from '@/types/onlineTest';

interface AdminResultsTabProps {
  adminKey: string;
  onReviewSpeaking?: (attemptId: string) => void;
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function triggerCsvDownload(filename: string, rows: Array<Array<unknown>>) {
  const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AdminResultsTab: React.FC<AdminResultsTabProps> = ({
  adminKey,
  onReviewSpeaking,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [results, setResults] = useState<AdminResultSummary[]>([]);
  const [batchSummaries, setBatchSummaries] = useState<Record<string, BatchSummaryData>>({});

  // Filters
  const [search, setSearch] = useState('');
  const [testFilter, setTestFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [minScorePct, setMinScorePct] = useState('');
  const [autoSubmittedOnly, setAutoSubmittedOnly] = useState(false);

  // Batch summary / full report modal state
  const [showBatchSummary, setShowBatchSummary] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [selectedReport, setSelectedReport] = useState<{
    report: DetailedTestReport;
    batchSummary?: BatchSummaryData;
  } | null>(null);
  const [exportingCombined, setExportingCombined] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminListResults(adminKey);
      setResults(data.results);
      setBatchSummaries(data.batchSummaries || {});
    } catch (err: any) {
      setError(err?.message || 'Failed to load results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  const testOptions = useMemo(() => {
    const map = new Map<string, string>();
    results.forEach((r) => map.set(r.testId, r.testTitle));
    return Array.from(map.entries());
  }, [results]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minPct = minScorePct ? Number(minScorePct) : null;
    return results.filter((r) => {
      if (testFilter && r.testId !== testFilter) return false;
      if (autoSubmittedOnly && !r.autoSubmitted) return false;
      if (dateFrom && r.submittedAt.slice(0, 10) < dateFrom) return false;
      if (minPct !== null && Number.isFinite(minPct) && r.percentage < minPct) return false;
      if (q) {
        const text = `${r.studentName} ${r.phone} ${r.reportCode}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [autoSubmittedOnly, dateFrom, minScorePct, results, search, testFilter]);

  const activeBatchSummary = useMemo(() => {
    const key = testFilter || testOptions[0]?.[0] || '';
    return key ? batchSummaries[key] : undefined;
  }, [batchSummaries, testFilter, testOptions]);

  const openFullReport = async (attemptId: string) => {
    setLoadingReport(true);
    setError('');
    try {
      const data = await adminGetResult(adminKey, attemptId);
      setSelectedReport(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load full student report.');
    } finally {
      setLoadingReport(false);
    }
  };

  const handleExportAttemptsCsv = () => {
    const headers = [
      'Attempt ID',
      'Report Code',
      'Test Title',
      'Student Name',
      'Phone',
      'Submitted At',
      'Score',
      'Max Score',
      'Percentage',
      'Auto Submitted',
      'Auto Submit Reason',
      'Warnings Count',
      'Speaking Status',
      'Speaking Score',
    ];
    const rows = filtered.map((r) => [
      r.attemptId,
      r.reportCode,
      r.testTitle,
      r.studentName,
      r.phone,
      r.submittedAt,
      r.score,
      r.maxScore,
      r.percentage,
      r.autoSubmitted ? 'Yes' : 'No',
      r.autoSubmitReason || '',
      r.warningsCount,
      r.speakingStatus,
      r.speakingStatus === 'Reviewed' ? r.speakingScore ?? '' : 'Pending',
    ]);
    triggerCsvDownload(`test-attempts-${new Date().toISOString().slice(0, 10)}.csv`, [
      headers,
      ...rows,
    ]);
  };

  const handleExportCombinedCsv = async () => {
    if (filtered.length === 0) return;
    setExportingCombined(true);
    try {
      const fullReports = await Promise.all(
        filtered.map((r) => adminGetResult(adminKey, r.attemptId).then((res) => res.report))
      );
      const sectionSet = new Set<string>();
      fullReports.forEach((rep) => {
        rep.sectionBreakdown.forEach((s) => sectionSet.add(s.section));
      });
      const sectionCols = Array.from(sectionSet);

      const headers = [
        'Attempt ID',
        'Report Code',
        'Student Name',
        'Phone',
        'Test Title',
        'Submitted At',
        'Score',
        'Max Score',
        'Percentage',
        ...sectionCols.map((s) => `${s} Score`),
        ...sectionCols.map((s) => `${s} %`),
        'Speaking Status',
        'Speaking Overall Score',
        'Speaking Level',
        'Warnings Count',
        'Submission Status',
      ];

      const rows = fullReports.map((rep) => {
        const secMap = new Map(rep.sectionBreakdown.map((s) => [s.section, s]));
        return [
          rep.attemptId,
          rep.reportCode,
          rep.studentName,
          rep.phone,
          rep.testTitle,
          rep.submittedAt,
          rep.score,
          rep.maxScore,
          rep.percentage,
          ...sectionCols.map((s) => {
            const item = secMap.get(s);
            return item ? `${item.score}/${item.maxScore}` : '';
          }),
          ...sectionCols.map((s) => {
            const item = secMap.get(s);
            return item ? `${item.percentage}%` : '';
          }),
          rep.speaking.status,
          rep.speaking.status === 'Reviewed' ? rep.speaking.overallScore ?? '' : 'Pending',
          rep.speaking.status === 'Reviewed' ? rep.speaking.level ?? '' : 'Pending',
          rep.warningsCount,
          rep.statusText,
        ];
      });

      triggerCsvDownload(`combined-section-speaking-report-${new Date().toISOString().slice(0, 10)}.csv`, [
        headers,
        ...rows,
      ]);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate combined CSV.');
    } finally {
      setExportingCombined(false);
    }
  };

  const handleExportBatchCsv = () => {
    if (!activeBatchSummary) return;
    const headers = [
      'Question #',
      'Section',
      'Question',
      'Accuracy %',
      'Wrong/Skipped Count',
      'Average Time (s)',
    ];
    const rows = activeBatchSummary.questionStats.map((q) => [
      q.number,
      q.section,
      q.questionText.replace(/\n/g, ' '),
      q.accuracyPercent,
      q.wrongCount,
      q.averageTimeSeconds,
    ]);
    triggerCsvDownload(`batch-summary-${activeBatchSummary.testId}.csv`, [headers, ...rows]);
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-10 text-center">
        <Loader2 className="w-7 h-7 text-[#0B5FB5] animate-spin mx-auto mb-2" />
        <p className="text-sm text-[#475569]">Loading student results...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-[#A1201D]"
        >
          {error}
        </div>
      )}

      {/* Toolbar & CSV Actions */}
      <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, phone, or code..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm text-[#0A1A3F]"
            />
          </div>

          <select
            value={testFilter}
            onChange={(e) => setTestFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
          >
            <option value="">All Tests</option>
            {testOptions.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
          />

          <input
            type="number"
            min={0}
            max={100}
            value={minScorePct}
            onChange={(e) => setMinScorePct(e.target.value)}
            placeholder="Min Score %"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0A1A3F]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#0A1A3F]">
              <input
                type="checkbox"
                checked={autoSubmittedOnly}
                onChange={(e) => setAutoSubmittedOnly(e.target.checked)}
                className="h-4 w-4 rounded text-[#0B5FB5]"
              />
              <span>Auto-Submitted Only</span>
            </label>
            <span className="text-[#475569]">Showing {filtered.length} attempt(s)</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0A1A3F] hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBatchSummary((v) => !v)}
              disabled={!activeBatchSummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B5FB5]/30 text-xs font-semibold text-[#0B5FB5] hover:bg-[#F4F8FF] disabled:opacity-40"
            >
              <BarChart3 className="w-4 h-4" />
              <span>{showBatchSummary ? 'Hide Batch Summary' : 'Batch Summary'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportAttemptsCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0A1A3F] disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Attempts CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportCombinedCsv}
              disabled={filtered.length === 0 || exportingCombined}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B5FB5] text-white text-xs font-semibold disabled:opacity-40"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>
                {exportingCombined ? 'Preparing Combined CSV...' : 'Export Combined CSV'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Batch Summary View */}
      {showBatchSummary && activeBatchSummary && (
        <div className="rounded-2xl bg-white border border-[#0B5FB5]/20 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5]">
                Batch Summary Analytics
              </p>
              <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
                {activeBatchSummary.testTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleExportBatchCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/20 text-xs font-semibold text-[#0B5FB5]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Batch Summary CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F4F8FF] p-3.5 border border-[#0B5FB5]/12">
              <p className="text-xs text-[#475569]">Attempts</p>
              <p className="font-heading text-2xl font-extrabold text-[#0A1A3F]">
                {activeBatchSummary.attempts}
              </p>
            </div>
            <div className="rounded-xl bg-[#F4F8FF] p-3.5 border border-[#0B5FB5]/12">
              <p className="text-xs text-[#475569]">Average Score</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B5FB5]">
                {activeBatchSummary.averageScore} / {activeBatchSummary.maxScore}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3.5 border border-emerald-200">
              <p className="text-xs text-emerald-700">Highest</p>
              <p className="font-heading text-2xl font-extrabold text-emerald-800">
                {activeBatchSummary.highestScore}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3.5 border border-amber-200">
              <p className="text-xs text-amber-800">Lowest</p>
              <p className="font-heading text-2xl font-extrabold text-amber-900">
                {activeBatchSummary.lowestScore}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-[#475569]">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 px-3">Section</th>
                  <th className="py-2 px-3">Question</th>
                  <th className="py-2 px-3">Accuracy %</th>
                  <th className="py-2 px-3">Missed Count</th>
                  <th className="py-2 pl-3">Avg Time</th>
                </tr>
              </thead>
              <tbody>
                {[...activeBatchSummary.questionStats]
                  .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
                  .map((q) => (
                    <tr key={q.questionId} className="border-b border-slate-100 text-[#0A1A3F]">
                      <td className="py-2 pr-3 font-bold">Q{q.number}</td>
                      <td className="py-2 px-3 text-xs text-[#475569]">{q.section}</td>
                      <td className="py-2 px-3 max-w-md truncate">
                        {q.questionText.replace(/\n/g, ' ')}
                      </td>
                      <td className="py-2 px-3 font-bold text-[#0B5FB5]">{q.accuracyPercent}%</td>
                      <td className="py-2 px-3 text-[#A1201D] font-semibold">{q.wrongCount}</td>
                      <td className="py-2 pl-3 font-mono text-xs">{q.averageTimeSeconds}s</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 shadow-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#475569]">No matching student attempts found.</p>
        ) : (
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-[#475569]">
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Test</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Speaking</th>
                <th className="py-3 px-4">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.attemptId}
                  onClick={() => openFullReport(r.attemptId)}
                  className="border-b border-slate-100 hover:bg-[#F4F8FF] cursor-pointer transition-colors text-[#0A1A3F]"
                >
                  <td className="py-3 px-4 font-semibold">{r.studentName}</td>
                  <td className="py-3 px-4 font-mono text-xs">{r.phone}</td>
                  <td className="py-3 px-4 text-xs text-[#334766]">{r.testTitle}</td>
                  <td className="py-3 px-4 font-bold text-[#0B5FB5]">
                    {r.score}/{r.maxScore} ({r.percentage}%)
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {r.autoSubmitted ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#A1201D] font-semibold border border-red-200">
                        Auto-Submitted
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                        Normal
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>
                        {r.speakingStatus === 'Reviewed'
                          ? `${r.speakingScore?.toFixed(1) ?? ''}/5 Reviewed`
                          : 'Pending'}
                      </span>
                      {onReviewSpeaking && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onReviewSpeaking(r.attemptId);
                          }}
                          className="px-2 py-0.5 rounded-md bg-[#F4F8FF] border border-[#0B5FB5]/25 text-[#0B5FB5] hover:bg-[#0B5FB5] hover:text-white transition-colors text-[11px] font-bold"
                        >
                          {r.speakingStatus === 'Reviewed' ? 'View' : 'Assess'}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#475569]">
                    {new Date(r.submittedAt).toLocaleString('en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Full Report Modal */}
      {(loadingReport || selectedReport) && (
        <div className="fixed inset-0 z-50 bg-[#061230]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div className="bg-[#F4F8FF] rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="print:hidden bg-[#0A1A3F] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold">Full Candidate Report</h3>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close report window"
                className="p-1.5 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {loadingReport ? (
                <div className="p-12 text-center">
                  <Loader2 className="w-7 h-7 text-[#0B5FB5] animate-spin mx-auto mb-2" />
                  <p className="text-sm text-[#475569]">Loading detailed report...</p>
                </div>
              ) : (
                selectedReport && (
                  <DetailedReportView
                    report={selectedReport.report}
                    isAdminView
                    batchSummary={selectedReport.batchSummary}
                    showReportCodeHint={false}
                  />
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
