import React, { useState } from 'react';
import { AlertTriangle, FileSearch, Loader2, ShieldCheck } from 'lucide-react';
import { DetailedReportView } from '@/components/test/DetailedReportView';
import {
  getMissingTestEnvVars,
  isTestApiConfigured,
  lookupStudentReport,
} from '@/services/testApi';
import { DetailedTestReport } from '@/types/onlineTest';

const MyReportPage: React.FC = () => {
  const apiReady = isTestApiConfigured();
  const missingEnvVars = getMissingTestEnvVars();
  const [phone, setPhone] = useState('');
  const [reportCode, setReportCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<DetailedTestReport | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError('Enter the 10-digit Indian mobile number used for your test.');
      return;
    }
    if (!/^\d{6}$/.test(reportCode.trim())) {
      setError('Enter the 6-digit report code shown on your submission screen / PDF.');
      return;
    }
    setLoading(true);
    try {
      const found = await lookupStudentReport({
        phone: phone.trim(),
        reportCode: reportCode.trim(),
      });
      setReport(found);
    } catch (err: any) {
      setReport(null);
      setError(err?.message || 'Report not found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="site-container space-y-8">
        <div className="print:hidden max-w-2xl mx-auto rounded-2xl bg-[#0A1A3F] text-white p-6 sm:p-8 border border-white/10 shadow-md space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#29B6FF]/15 text-[#7FD8FF] border border-[#29B6FF]/40 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Private Candidate Lookup</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
            Check My Evaluation Report
          </h1>
          <p className="text-sm text-[#DCE6F7]">
            Enter both your registered 10-digit mobile number and the 6-digit report code provided
            after submitting your assessment.
          </p>
        </div>

        {!apiReady ? (
          <div className="max-w-xl mx-auto rounded-2xl bg-white border border-red-200 p-6 text-center space-y-2 shadow-sm">
            <AlertTriangle className="w-8 h-8 text-[#D8403C] mx-auto" />
            <p className="font-bold text-[#0A1A3F]">Service Not Configured</p>
            <p className="text-sm text-[#334766]">
              Missing environment variable:{' '}
              <code>{(missingEnvVars[0] || 'VITE_TEST_API_URL')}</code>. Contact Creative Computers
              to verify your result.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleLookup}
            className="print:hidden max-w-2xl mx-auto rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 shadow-sm space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="lookup-phone"
                  className="block text-sm font-semibold text-[#0A1A3F] mb-1.5"
                >
                  Registered Mobile Number
                </label>
                <input
                  id="lookup-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0A1A3F] focus:outline-none focus:ring-2 focus:ring-[#29B6FF]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="lookup-code"
                  className="block text-sm font-semibold text-[#0A1A3F] mb-1.5"
                >
                  6-Digit Report Code
                </label>
                <input
                  id="lookup-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={reportCode}
                  onChange={(e) => setReportCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-[#0A1A3F] focus:outline-none focus:ring-2 focus:ring-[#29B6FF]"
                  required
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-medium text-[#A1201D]"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#475569]">
                Limited to 5 lookups per mobile number per hour.
              </span>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold hover:bg-[#094a8f]"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSearch className="w-4 h-4" />
                )}
                <span>{loading ? 'Searching...' : 'View My Report'}</span>
              </button>
            </div>
          </form>
        )}

        {report && (
          <DetailedReportView report={report} isAdminView={false} showReportCodeHint={false} />
        )}
      </div>
    </div>
  );
};

export default MyReportPage;
