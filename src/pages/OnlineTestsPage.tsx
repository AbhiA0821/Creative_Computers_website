import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, FileCheck2, ShieldCheck } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { ONLINE_TESTS } from '@/data/onlineTests';

const OnlineTestsPage: React.FC = () => {
  return (
    <div className="pb-20">
      <section data-surface="dark" className="hero-gradient-bg surface-dark pt-28 pb-14 text-white">
        <div className="site-container space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7FD8FF]">
            Assessments &amp; Screening
          </p>
          <h1 className="font-heading font-extrabold text-white">
            Online <span className="text-gradient">Tests</span>
          </h1>
          <p className="text-base text-[#DCE6F7] max-w-[62ch]">
            Select an assessment below to begin in your browser with AI-assisted monitoring.
          </p>
          <div className="pt-1">
            <Link
              to="/my-report"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#29B6FF]/50 text-xs sm:text-sm font-semibold text-white hover:bg-[#29B6FF] hover:text-[#061230] transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Already submitted? Check My Speaking Evaluation</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="site-container pt-12 space-y-8">
        <SectionHeading
          eyebrow="AVAILABLE ASSESSMENTS"
          title="Select an Online"
          highlight="Test"
          theme="light"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {ONLINE_TESTS.filter((test) => test.isActive).map((test) => {
            const isProctored = test.mode === 'proctored';
            return (
              <article
                key={test.id}
                className="light-card h-full flex flex-col justify-between p-6 sm:p-7 space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F8FF] text-[#0B5FB5] border border-[#0B5FB5]/20">
                      {test.category}
                    </span>
                    {isProctored && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#0A1A3F] text-[#7FD8FF] border border-[#29B6FF]/40">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Proctored
                      </span>
                    )}
                  </div>

                  <h2 className="font-heading text-xl font-bold text-[#0A1A3F]">{test.title}</h2>
                  <p className="text-sm text-[#334766] leading-relaxed">{test.subtitle}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                    <Clock className="w-4 h-4 text-[#0B5FB5]" />
                    <span>
                      {test.durationMinutes} min
                      {test.questionCount ? ` • ${test.questionCount} questions` : ''}
                    </span>
                  </span>

                  {isProctored ? (
                    <Link
                      to={`/test/${test.id}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary-red text-sm font-semibold press-feedback"
                    >
                      <span>Start Proctored Test</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <a
                      href={test.externalUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B5FB5] text-white text-sm font-semibold hover:bg-[#094a8f] transition-colors"
                    >
                      <span>Open External Form</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default OnlineTestsPage;
