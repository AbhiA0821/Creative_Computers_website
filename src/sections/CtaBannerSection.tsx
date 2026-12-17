import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import { RevealBox } from '@/motion';

export const CtaBannerSection: React.FC = () => {
  return (
    <section
      data-surface="dark"
      className="relative z-10 py-10 md:py-14 dark-section-bg surface-dark text-white border-t border-white/10"
    >
      <div className="site-container">
        <RevealBox className="rounded-[20px] cta-vibrant-gradient px-6 py-7 sm:px-10 sm:py-9 shadow-2xl text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
                Creative Computers • Since {siteConfig.brand.foundedYear}
              </p>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-white">
                Ready to start your career in design and manufacturing?
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/enquiry"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 btn-primary-red text-sm font-semibold press-feedback"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <a
                href={siteConfig.contact.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[12px] bg-[#061230]/80 hover:bg-[#061230] border border-white/20 text-white text-sm font-semibold transition-colors press-feedback"
              >
                <Phone className="w-4 h-4 text-[#29B6FF]" aria-hidden="true" />
                <span>Call Us</span>
              </a>
            </div>
          </div>
        </RevealBox>
      </div>
    </section>
  );
};
