import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Mic,
  MinusCircle,
  ShieldAlert,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { QuestionTextBlock } from '@/components/test/QuestionTextBlock';
import { buildStrengthsAndImprovements, getVerdictBand } from '@/config/reportBands';
import { SPEAKING_RUBRIC_CRITERIA } from '@/config/speakingRubric';
import { siteConfig } from '@/config/siteConfig';
import { BatchSummaryData, DetailedTestReport } from '@/types/onlineTest';

interface DetailedReportViewProps {
  report: DetailedTestReport;
  isAdminView?: boolean;
  batchSummary?: BatchSummaryData;
  showReportCodeHint?: boolean;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem}s`;
  return `${m}m ${rem}s`;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export const DetailedReportView: React.FC<DetailedReportViewProps> = ({
  report,
  isAdminView = false,
  batchSummary,
  showReportCodeHint = true,
}) => {
  const verdict = getVerdictBand(report.percentage);
  const showCorrectAnswers = isAdminView || report.showAnswers;
  const narrative = buildStrengthsAndImprovements({
    sectionBreakdown: report.sectionBreakdown,
    attemptedAccuracy: report.attemptedAccuracy,
    unansweredCount: report.unansweredCount,
    totalTimeSeconds: report.totalTimeSeconds,
    allowedTimeSeconds: report.allowedTimeSeconds,
    percentage: report.percentage,
  });

  const verdictColorMap = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    cyan: 'bg-sky-50 text-[#0B5FB5] border-sky-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-[#A1201D] border-red-200',
  };

  const batchAvgBySection = new Map(
    (batchSummary?.sectionAverages || []).map((s) => [s.section, s.averagePercentage])
  );

  const maxQuestionTime = Math.max(
    10,
    ...report.questionBreakdown.map((q) => q.timeSpentSeconds || 0)
  );

  return (
    <div id="printable-test-report" className="space-y-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#0B5FB5]/15 p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-sm text-[#334766]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A1A3F]">
            <FileText className="w-4 h-4 text-[#0B5FB5]" />
            <span>Official Assessment Report</span>
          </span>
          {showReportCodeHint && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F8FF] border border-[#0B5FB5]/20 text-xs font-semibold text-[#0A1A3F]">
              Report Code: <span className="font-mono text-[#0B5FB5]">{report.reportCode}</span>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold hover:bg-[#094a8f] transition-colors press-feedback"
        >
          <Download className="w-4 h-4" />
          <span>Download Report as PDF</span>
        </button>
      </div>

      {/* Printable Header & Candidate Identity */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 sm:p-8 shadow-sm space-y-6 break-inside-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <BrandLogo variant="light-surface" />
          <div className="text-left sm:text-right text-xs text-[#475569] space-y-0.5">
            <p className="font-semibold text-[#0A1A3F]">{siteConfig.contact.address}</p>
            <p>{siteConfig.contact.phoneDisplay}</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0B5FB5]">
              Assessment Performance Report
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0A1A3F]">
              {report.testTitle}
            </h2>
          </div>
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold self-start lg:self-auto ${verdictColorMap[verdict.tone]}`}
          >
            <Award className="w-4 h-4" />
            <span>Verdict: {verdict.label}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/12 p-4 text-sm">
          <div>
            <p className="text-xs text-[#475569]">Candidate Name</p>
            <p className="font-semibold text-[#0A1A3F]">{report.studentName}</p>
          </div>
          <div>
            <p className="text-xs text-[#475569]">Phone Number</p>
            <p className="font-semibold text-[#0A1A3F] font-mono">{report.phone}</p>
          </div>
          <div>
            <p className="text-xs text-[#475569]">6-Digit Report Code</p>
            <p className="font-semibold text-[#0B5FB5] font-mono">{report.reportCode}</p>
          </div>
          <div>
            <p className="text-xs text-[#475569]">Date &amp; Time Submitted</p>
            <p className="font-semibold text-[#0A1A3F]">{formatDateTime(report.submittedAt)}</p>
          </div>
          <div>
            <p className="text-xs text-[#475569]">Total Time Taken</p>
            <p className="font-semibold text-[#0A1A3F]">
              {formatDuration(report.totalTimeSeconds)} / {formatDuration(report.allowedTimeSeconds)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#475569]">Submission Status</p>
            <p
              className={`font-semibold ${
                report.autoSubmitted ? 'text-[#A1201D]' : 'text-emerald-700'
              }`}
            >
              {report.statusText}
            </p>
          </div>
        </div>

        {showReportCodeHint && !isAdminView && (
          <p className="text-xs text-[#475569] bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
            Save your 6-digit report code (<strong className="text-[#0A1A3F]">{report.reportCode}</strong>)
            and phone number to view your staff-reviewed speaking score later at{' '}
            <Link to="/my-report" className="text-[#0B5FB5] font-semibold underline">
              /my-report
            </Link>
            .
          </p>
        )}
      </section>

      {/* Overall Score & Summary */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-5 break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">Overall Written Performance</h3>
          <p className="text-sm text-[#475569]">{verdict.description}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-3.5">
            <p className="text-xs text-[#475569]">Total Score</p>
            <p className="font-heading text-2xl font-extrabold text-[#0B5FB5]">
              {report.score} / {report.maxScore}
            </p>
          </div>
          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-3.5">
            <p className="text-xs text-[#475569]">Percentage</p>
            <p className="font-heading text-2xl font-extrabold text-[#0A1A3F]">
              {report.percentage}%
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
            <p className="text-xs text-emerald-700">Correct</p>
            <p className="font-heading text-2xl font-extrabold text-emerald-800">
              {report.correctCount}
            </p>
          </div>
          <div className="rounded-xl bg-red-50/70 border border-red-200 p-3.5">
            <p className="text-xs text-[#A1201D]">Wrong</p>
            <p className="font-heading text-2xl font-extrabold text-[#A1201D]">
              {report.wrongCount}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <p className="text-xs text-[#475569]">Unanswered</p>
            <p className="font-heading text-2xl font-extrabold text-[#0A1A3F]">
              {report.unansweredCount}
            </p>
          </div>
          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-3.5">
            <p className="text-xs text-[#475569]">Attempted Accuracy</p>
            <p className="font-heading text-2xl font-extrabold text-[#0A1A3F]">
              {report.attemptedAccuracy}%
            </p>
          </div>
        </div>

        {isAdminView &&
          typeof report.totalAttemptsForTest === 'number' &&
          report.totalAttemptsForTest >= 10 &&
          typeof report.rank === 'number' && (
            <div className="rounded-xl bg-[#0A1A3F] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>
                Batch Rank: <strong>#{report.rank}</strong> out of {report.totalAttemptsForTest}{' '}
                attempts
              </span>
              <span>
                Percentile: <strong className="text-[#29B6FF]">{report.percentile}th</strong>
              </span>
            </div>
          )}
      </section>

      {/* Section-wise Breakdown + SVG Bar Chart */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-5 break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">Section-Wise Breakdown</h3>
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            {report.strongestSection && (
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Strongest: {report.strongestSection}
              </span>
            )}
            {report.weakestSection && (
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Needs Focus: {report.weakestSection}
              </span>
            )}
          </div>
        </div>

        {/* Printable SVG Section Bar Chart */}
        {report.sectionBreakdown.length > 0 && (
          <div className="rounded-xl bg-[#F8FAFF] border border-[#0B5FB5]/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] mb-3">
              Section Score Percentage (%)
            </p>
            <svg
              viewBox={`0 0 640 ${Math.max(120, report.sectionBreakdown.length * 46 + 24)}`}
              className="w-full h-auto"
              role="img"
              aria-label="Section-wise score percentage chart"
            >
              {report.sectionBreakdown.map((sec, idx) => {
                const y = 16 + idx * 46;
                const barWidth = Math.max(4, Math.round((sec.percentage / 100) * 320));
                const batchPct = batchAvgBySection.get(sec.section);
                return (
                  <g key={sec.section}>
                    <text
                      x="4"
                      y={y + 18}
                      fill="#0A1A3F"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {sec.section.length > 28 ? `${sec.section.slice(0, 26)}…` : sec.section}
                    </text>
                    <rect
                      x="220"
                      y={y + 4}
                      width="320"
                      height="20"
                      rx="6"
                      fill="#E2E8F0"
                    />
                    <rect
                      x="220"
                      y={y + 4}
                      width={barWidth}
                      height="20"
                      rx="6"
                      fill="#0B5FB5"
                    />
                    {isAdminView && typeof batchPct === 'number' && (
                      <line
                        x1={220 + Math.round((batchPct / 100) * 320)}
                        y1={y}
                        x2={220 + Math.round((batchPct / 100) * 320)}
                        y2={y + 28}
                        stroke="#D8403C"
                        strokeWidth="2.5"
                      />
                    )}
                    <text
                      x="552"
                      y={y + 18}
                      fill="#0A1A3F"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {sec.percentage}% ({sec.score}/{sec.maxScore})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-[#475569]">
                <th className="py-2.5 pr-4">Section</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">Percentage</th>
                <th className="py-2.5 px-3">Correct</th>
                <th className="py-2.5 px-3">Wrong</th>
                <th className="py-2.5 px-3">Unanswered</th>
                <th className="py-2.5 px-3">Avg Time/Q</th>
                {isAdminView && batchSummary && <th className="py-2.5 pl-3">Batch Average</th>}
              </tr>
            </thead>
            <tbody>
              {report.sectionBreakdown.map((sec) => {
                const batchPct = batchAvgBySection.get(sec.section);
                return (
                  <tr key={sec.section} className="border-b border-slate-100 text-[#0A1A3F]">
                    <td className="py-2.5 pr-4 font-semibold">{sec.section}</td>
                    <td className="py-2.5 px-3 font-medium">
                      {sec.score} / {sec.maxScore}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#0B5FB5]">{sec.percentage}%</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-semibold">{sec.correct}</td>
                    <td className="py-2.5 px-3 text-[#A1201D] font-semibold">{sec.wrong}</td>
                    <td className="py-2.5 px-3 text-[#475569]">{sec.unanswered}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">{sec.averageTimeSeconds}s</td>
                    {isAdminView && batchSummary && (
                      <td className="py-2.5 pl-3 text-xs font-semibold text-[#475569]">
                        {typeof batchPct === 'number'
                          ? `Batch avg: ${batchPct}% (${
                              sec.percentage >= batchPct ? `+${sec.percentage - batchPct}` : sec.percentage - batchPct
                            }%)`
                          : '—'}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Time Analysis & Printable Question-Time SVG Chart */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-4 break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-lg font-bold text-[#0A1A3F] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#0B5FB5]" />
            <span>Time Analysis</span>
          </h3>
          <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-[#334766]">
            <span>
              Total: <strong className="text-[#0A1A3F]">{formatDuration(report.totalTimeSeconds)}</strong> /{' '}
              {formatDuration(report.allowedTimeSeconds)}
            </span>
            {report.fastestQuestion && (
              <span>
                Fastest: <strong className="text-emerald-700">Q{report.fastestQuestion.number} ({report.fastestQuestion.seconds}s)</strong>
              </span>
            )}
            {report.slowestQuestion && (
              <span>
                Slowest: <strong className="text-[#0B5FB5]">Q{report.slowestQuestion.number} ({report.slowestQuestion.seconds}s)</strong>
              </span>
            )}
          </div>
        </div>

        {report.questionBreakdown.length > 0 && (
          <div className="rounded-xl bg-[#F8FAFF] border border-[#0B5FB5]/10 p-4 overflow-x-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] mb-2">
              Seconds Spent Per Question
            </p>
            <svg
              viewBox={`0 0 ${Math.max(480, report.questionBreakdown.length * 32 + 24)} 150`}
              className="w-full h-auto min-w-[440px]"
              role="img"
              aria-label="Time spent per question bar chart"
            >
              {report.questionBreakdown.map((q, idx) => {
                const barH = Math.max(4, Math.round((q.timeSpentSeconds / maxQuestionTime) * 95));
                const x = 16 + idx * 32;
                const y = 115 - barH;
                const fill =
                  q.status === 'Correct'
                    ? '#059669'
                    : q.status === 'Wrong'
                    ? '#D8403C'
                    : '#94A3B8';
                return (
                  <g key={q.questionId}>
                    <text
                      x={x + 10}
                      y={Math.max(12, y - 4)}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="9"
                    >
                      {q.timeSpentSeconds}s
                    </text>
                    <rect x={x} y={y} width="20" height={barH} rx="4" fill={fill} />
                    <text
                      x={x + 10}
                      y="134"
                      textAnchor="middle"
                      fill="#0A1A3F"
                      fontSize="10"
                      fontWeight="600"
                    >
                      Q{q.questionNumber}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </section>

      {/* Communication (Speaking) Assessment */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-5 break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mic className="w-5 h-5 text-[#0B5FB5]" />
            <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
              Communication (Speaking) Assessment
            </h3>
          </div>
          {report.speaking.status === 'Reviewed' ? (
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
              Reviewed by Creative Computers • {report.speaking.level} ({report.speaking.overallScore}/5)
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-slate-100 text-[#475569] border border-slate-200 text-xs font-semibold">
              Recorded. Evaluation pending.
            </span>
          )}
        </div>

        {report.speaking.status === 'Pending' ? (
          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/12 p-4 text-sm text-[#334766]">
            Recorded. Evaluation pending. Instructors will listen to your two recorded tasks and
            publish your rubric evaluation. Check status later at{' '}
            <Link to="/my-report" className="font-semibold text-[#0B5FB5] underline">
              /my-report
            </Link>{' '}
            with your phone number and report code <strong className="font-mono">{report.reportCode}</strong>.
          </div>
        ) : (
          <div className="space-y-5">
            {/* 6-Criteria SVG Horizontal Bar Chart */}
            {report.speaking.criteriaAverages && (
              <div className="rounded-xl bg-[#F8FAFF] border border-[#0B5FB5]/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] mb-3">
                  Six Speaking Rubric Criteria (Out of 5)
                </p>
                <svg
                  viewBox="0 0 600 220"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Communication speaking criteria chart"
                >
                  {SPEAKING_RUBRIC_CRITERIA.map((c, idx) => {
                    const val = report.speaking.criteriaAverages?.[c.key] ?? 0;
                    const y = 12 + idx * 34;
                    const width = Math.max(4, Math.round((val / 5) * 320));
                    return (
                      <g key={c.key}>
                        <text x="4" y={y + 16} fill="#0A1A3F" fontSize="12" fontWeight="600">
                          {c.label}
                        </text>
                        <rect x="160" y={y + 4} width="320" height="16" rx="5" fill="#E2E8F0" />
                        <rect x="160" y={y + 4} width={width} height="16" rx="5" fill="#0B5FB5" />
                        <text x="495" y={y + 16} fill="#0A1A3F" fontSize="12" fontWeight="700">
                          {val.toFixed(1)} / 5
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.speaking.tasks.map((task) => (
                <div
                  key={task.taskNumber}
                  className="rounded-xl border border-[#0B5FB5]/15 bg-[#F8FAFF] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5]">
                      Task {task.taskNumber} ({task.type === 'readAloud' ? 'Read Aloud' : 'Topic'})
                    </span>
                    <span className="text-xs font-bold text-[#0A1A3F] bg-white px-2.5 py-1 rounded-full border border-slate-200">
                      Avg: {task.averageScore.toFixed(1)} / 5
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#0A1A3F]">{task.prompt}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {SPEAKING_RUBRIC_CRITERIA.map((c) => (
                      <div key={c.key} className="rounded-lg bg-white px-2.5 py-1.5 border border-slate-200">
                        <span className="text-[#475569] block">{c.label}</span>
                        <span className="font-bold text-[#0A1A3F]">{task.scores[c.key]}/5</span>
                      </div>
                    ))}
                  </div>
                  {task.comment && (
                    <p className="text-xs text-[#334766] bg-white rounded-lg p-3 border border-slate-200">
                      <strong className="text-[#0A1A3F]">Staff Comment:</strong> {task.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Integrity Summary (Neutral) */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-3 break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg font-bold text-[#0A1A3F] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#0B5FB5]" />
            <span>Monitoring Summary</span>
          </h3>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-[#0A1A3F] border border-slate-200">
            AI-Assisted Monitoring • Warnings Recorded: {report.warningsCount}
          </span>
        </div>

        {report.violations.length === 0 ? (
          <p className="text-sm text-[#334766]">0 warnings recorded during this attempt.</p>
        ) : (
          <ul className="space-y-2 text-xs sm:text-sm">
            {report.violations.map((v, i) => (
              <li
                key={`${v.timestamp}-${i}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2"
              >
                <span className="font-medium text-[#0A1A3F]">
                  {v.type}: {v.reason}
                </span>
                <span className="text-xs text-[#475569] font-mono">
                  {formatDateTime(v.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Strengths, Areas to Improve & Suggested Next Step */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-5 break-inside-avoid">
        <h3 className="font-heading text-lg font-bold text-[#0A1A3F] flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#0B5FB5]" />
          <span>Strengths, Areas to Improve &amp; Next Step</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Strengths</p>
            <ul className="space-y-1.5 text-sm text-[#0A1A3F] list-disc pl-5">
              {narrative.strengths.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-amber-50/50 border border-amber-200 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Areas to Improve
            </p>
            <ul className="space-y-1.5 text-sm text-[#0A1A3F] list-disc pl-5">
              {narrative.improvements.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B5FB5]">
              Suggested Next Step
            </p>
            <p className="font-semibold text-[#0A1A3F]">{narrative.nextStep.headline}</p>
            <p className="text-sm text-[#334766]">{narrative.nextStep.detail}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0 print:hidden">
            <Link
              to={narrative.nextStep.primaryLinkTo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B5FB5] text-white text-xs sm:text-sm font-semibold hover:bg-[#094a8f] transition-colors"
            >
              <span>{narrative.nextStep.primaryLinkLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={narrative.nextStep.secondaryLinkTo}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-primary-red text-xs sm:text-sm font-semibold"
            >
              <span>{narrative.nextStep.secondaryLinkLabel}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Question-by-Question Table */}
      <section className="report-card rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
            Question-by-Question Review
          </h3>
          {!showCorrectAnswers && (
            <span className="text-xs text-[#475569]">
              Correct answer column is hidden per test settings.
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-[#475569]">
                <th className="py-2.5 pr-3">#</th>
                <th className="py-2.5 px-3">Section</th>
                <th className="py-2.5 px-3 min-w-[240px]">Question</th>
                <th className="py-2.5 px-3">Your Answer</th>
                {showCorrectAnswers && <th className="py-2.5 px-3">Correct Answer</th>}
                <th className="py-2.5 px-3">Marks</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 pl-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {report.questionBreakdown.map((q) => (
                <tr
                  key={q.questionId}
                  className="border-b border-slate-100 align-top break-inside-avoid text-[#0A1A3F]"
                >
                  <td className="py-3 pr-3 font-bold">{q.questionNumber}</td>
                  <td className="py-3 px-3 text-xs text-[#475569] whitespace-nowrap">{q.section}</td>
                  <td className="py-3 px-3">
                    <QuestionTextBlock text={q.questionText} compact />
                    {showCorrectAnswers && q.explanation && (
                      <p className="mt-1.5 text-xs text-[#475569]">Note: {q.explanation}</p>
                    )}
                  </td>
                  <td className="py-3 px-3 font-medium">
                    {q.studentAnswerLabels.length > 0 ? q.studentAnswerLabels.join(', ') : '—'}
                  </td>
                  {showCorrectAnswers && (
                    <td className="py-3 px-3 font-semibold text-emerald-800">
                      {q.correctAnswerLabels?.join(', ') || '—'}
                    </td>
                  )}
                  <td className="py-3 px-3 font-semibold">
                    {q.marksObtained}/{q.maxMarks}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs">{q.timeSpentSeconds}s</td>
                  <td className="py-3 pl-3">
                    {q.status === 'Correct' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Correct
                      </span>
                    )}
                    {q.status === 'Wrong' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-[#A1201D] border border-red-200">
                        <XCircle className="w-3.5 h-3.5" />
                        Wrong
                      </span>
                    )}
                    {q.status === 'Skipped' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-[#475569] border border-slate-200">
                        <MinusCircle className="w-3.5 h-3.5" />
                        Skipped
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
