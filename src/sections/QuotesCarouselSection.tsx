import React, { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { QUOTES } from '@/data/quotes';
import { SectionHeading } from '@/components/SectionHeading';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

const QUOTE_INTERVAL_MS = 6000;

export const QuotesCarouselSection: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % QUOTES.length);
    }, QUOTE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () => setIndex((i) => (i - 1 + QUOTES.length) % QUOTES.length);
  const next = () => setIndex((i) => (i + 1) % QUOTES.length);
  const current = QUOTES[index];

  return (
    <section
      data-surface="dark"
      className="relative z-10 py-16 sm:py-24 dark-section-bg surface-dark text-white"
    >
      <div className="site-container">
        <div className="mb-12">
          <SectionHeading
            eyebrow="Words That Drive Us"
            title="Philosophy of"
            highlight="Design & Learning"
            align="center"
            theme="dark"
          />
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="max-w-3xl mx-auto glass-card-dark p-7 sm:p-11 relative overflow-hidden"
        >
          {/* Large decorative cyan quotation mark */}
          <Quote aria-hidden="true" className="w-14 h-14 text-[#29B6FF]/35 mb-4" />

          <div className="min-h-[120px] flex items-center">
            <AnimatePresence mode="wait">
              <m.blockquote
                key={current.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                className="space-y-4 w-full"
              >
                <p className="font-heading text-xl sm:text-2xl font-bold text-white leading-snug">
                  &ldquo;{current.text}&rdquo;
                </p>
                <footer className="text-sm font-semibold text-[#29B6FF]">
                  — {current.author}
                </footer>
              </m.blockquote>
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-1">
              {QUOTES.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`View quote ${i + 1}`}
                  className="p-2 min-w-[28px] min-h-[28px] flex items-center justify-center rounded-full press-feedback"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all ${
                      i === index ? 'w-7 bg-[#29B6FF]' : 'w-2.5 bg-white/30 hover:bg-white/50'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous quote"
                className="p-2 rounded-xl border border-white/15 hover:border-[#29B6FF] text-white transition-colors press-feedback"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next quote"
                className="p-2 rounded-xl border border-white/15 hover:border-[#29B6FF] text-white transition-colors press-feedback"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Progress bar showing time until next quote */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-[3px] bg-white/10 overflow-hidden"
          >
            {!reducedMotion && !paused && (
              <m.div
                key={`progress-${index}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: QUOTE_INTERVAL_MS / 1000, ease: 'linear' }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C]"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
