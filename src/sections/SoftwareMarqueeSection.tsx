import React, { useEffect, useRef, useState } from 'react';
import { SOFTWARE_MARQUEE } from '@/data/statsAndTestimonials';

export const SoftwareMarqueeSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);
  const items = [...SOFTWARE_MARQUEE, ...SOFTWARE_MARQUEE, ...SOFTWARE_MARQUEE];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      data-surface="dark"
      data-paused={!inView ? 'true' : undefined}
      className="relative z-10 py-10 bg-[#061230] surface-dark border-y border-white/10 overflow-hidden"
    >
      <div className="site-container mb-5 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#29B6FF]">
          Core Tools &amp; Technologies Covered
        </span>
        <span className="text-xs text-[#B8C4DB] hidden sm:inline">Hover to pause</span>
      </div>

      <div className="flex w-max animate-marquee gap-4 px-4">
        {items.map((tool, index) => (
          <div
            key={`${tool}-${index}`}
            className="shrink-0 px-5 py-3 rounded-full glass-card-dark flex items-center gap-2.5"
          >
            <span className="w-2 h-2 rounded-full bg-[#29B6FF]" aria-hidden="true" />
            <span className="font-heading text-sm font-semibold text-white whitespace-nowrap">
              {tool}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
