import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Info, Laptop, ShieldCheck } from 'lucide-react';
import { StudentTestPayload } from '@/types/onlineTest';

interface TestRulesConsentStepProps {
  test: StudentTestPayload;
  onContinue: (candidate: { name: string; phone: string }) => void;
  initialName?: string;
  initialPhone?: string;
}

export const TestRulesConsentStep: React.FC<TestRulesConsentStepProps> = ({
  test,
  onContinue,
  initialName = '',
  initialPhone = '',
}) => {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (!agreed) {
      setError('Please tick the consent checkbox to proceed.');
      return;
    }
    setError('');
    onContinue({ name: cleanName, phone: cleanPhone });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#0A1A3F] text-white p-6 sm:p-8 border border-white/10 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#29B6FF]/15 text-[#7FD8FF] border border-[#29B6FF]/40">
            <ShieldCheck className="w-3.5 h-3.5" />
            AI-Assisted Monitoring
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#DCE6F7]">
            <Clock className="w-3.5 h-3.5" />
            {test.durationMinutes} Minutes
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#DCE6F7]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {test.questions.length} Written Questions
            {test.communication?.enabled ? ' + 2 Speaking Tasks' : ''}
          </span>
        </div>

        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
          {test.title}
        </h1>

        {test.instructions.length > 0 && (
          <ul className="space-y-1.5 text-sm text-[#DCE6F7] list-disc pl-5">
            {test.instructions.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Rules + Data Collection Transparency */}
      <div className="rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#0A1A3F] flex items-center gap-2">
            <Laptop className="w-5 h-5 text-[#0B5FB5]" />
            <span>Assessment Rules</span>
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#334766]">
            <li className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/10 px-3.5 py-2.5">
              <strong>Supported devices:</strong> Desktop, laptop, and Android mobile browsers.
            </li>
            <li className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/10 px-3.5 py-2.5">
              <strong>Camera &amp; microphone on:</strong> Keep both connected throughout the test.
            </li>
            <li className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/10 px-3.5 py-2.5">
              <strong>Stay on the test screen:</strong> Do not switch tabs, minimize, or switch apps.
            </li>
            <li className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/10 px-3.5 py-2.5">
              <strong>3 warnings rule:</strong> No other devices or books. Reaching 3 warnings auto-submits the test.
            </li>
          </ul>
        </div>

        <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-2 text-sm text-[#0A1A3F]">
          <p className="font-bold flex items-center gap-2 text-[#0B5FB5]">
            <Info className="w-4 h-4 shrink-0" />
            <span>What Is Collected &amp; Privacy Notice</span>
          </p>
          <p className="text-[#334766] leading-relaxed">
            This assessment uses <strong>AI-assisted monitoring</strong> in your browser. We collect
            only your <strong>answers</strong>, a <strong>violation log</strong>, and{' '}
            <strong>voice recordings for the speaking section</strong>. Camera video is analyzed
            strictly on your device in real time and is <strong>NOT recorded or uploaded</strong>.
          </p>
          <p className="text-xs text-[#475569] flex items-start gap-1.5 pt-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 mt-0.5" />
            <span>
              Transparency note: Features such as Circle to Search or external second devices cannot
              be detected by a website.
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="candidate-name"
                className="block text-sm font-semibold text-[#0A1A3F] mb-1.5"
              >
                Full Name <span className="text-[#D8403C]">*</span>
              </label>
              <input
                id="candidate-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A1A3F] focus:outline-none focus:ring-2 focus:ring-[#29B6FF]"
                required
              />
            </div>
            <div>
              <label
                htmlFor="candidate-phone"
                className="block text-sm font-semibold text-[#0A1A3F] mb-1.5"
              >
                10-Digit Mobile Number <span className="text-[#D8403C]">*</span>
              </label>
              <input
                id="candidate-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9XXXXXXXXX"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A1A3F] font-mono focus:outline-none focus:ring-2 focus:ring-[#29B6FF]"
                required
              />
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0B5FB5] focus:ring-[#29B6FF]"
            />
            <span className="text-sm text-[#0A1A3F]">
              I agree to the test rules, local on-device AI-assisted camera monitoring (not
              recorded), violation logging, and voice recording collection for the speaking section.
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-medium text-[#A1201D]"
            >
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl btn-primary-red text-sm font-semibold press-feedback"
            >
              Continue to System Check
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
