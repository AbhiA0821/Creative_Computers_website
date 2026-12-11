import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { siteConfig } from '@/config/siteConfig';
import { RevealBox } from '@/motion';

export const CtaBannerSection: React.FC = () => {
  return (
    <section
      data-surface="dark"
      className="relative z-10 py-14 sm:py-20 dark-section-bg surface-dark text-white"
    >
      <div className="site-container">
        <RevealBox className="rounded-[20px] cta-vibrant-gradient p-8 sm:p-12 shadow-2xl text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
                Unlock Your Power by Learning
              </p>
              <h2 className="font-heading font-extrabold text-white">
                Ready to Master CAD, CAM, CNC &amp; AI Engineering?
              </h2>
              <p className="text-base text-white/90 max-w-[62ch]">
                Visit Creative Computers at Mahasatta Chowk, Ichalkaranji for a free career
                counselling session &amp; live lab demo, or submit your online enquiry today.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <Link
                to="/enquiry"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 btn-primary-red text-sm sm:text-base font-semibold"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={siteConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-[#061230]/80 hover:bg-[#061230] text-white text-sm font-semibold transition-colors press-feedback"
                >
                  <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors press-feedback"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Us</span>
                </a>
              </div>
            </div>
          </div>
        </RevealBox>
      </div>
    </section>
  );
};
