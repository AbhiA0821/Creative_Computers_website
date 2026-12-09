import React from 'react';
import { m } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Navigation, ExternalLink } from 'lucide-react';
import { FaLinkedin, FaInstagram, FaYoutube, FaWhatsapp } from 'react-icons/fa';
import { hasVerifiedEmail, siteConfig } from '@/config/siteConfig';
import { AiChipBadge } from '@/components/AiChipBadge';
import { SectionHeading } from '@/components/SectionHeading';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_EASE, SplitTextReveal } from '@/motion';

const ContactPage: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const allowHoverLift = isDesktop && !isTouch && !reducedMotion;

  const socialCards = [
    {
      name: 'LinkedIn',
      description: 'Industry updates, alumni placements & career guidance',
      url: siteConfig.socials.linkedin,
      icon: FaLinkedin,
      hoverCard:
        'hover:border-[#0A66C2] hover:shadow-[0_14px_34px_rgba(10,102,194,0.35)]',
      hoverIconBg: 'group-hover:bg-[#0A66C2] group-hover:text-white group-hover:border-[#0A66C2]',
    },
    {
      name: 'Instagram',
      description: 'Daily CAD/CNC reels, lab snapshots & student projects',
      url: siteConfig.socials.instagram,
      icon: FaInstagram,
      hoverCard:
        'hover:border-[#DD2A7B] hover:shadow-[0_14px_34px_rgba(221,42,123,0.35)]',
      hoverIconBg:
        'group-hover:bg-gradient-to-tr group-hover:from-[#F58529] group-hover:via-[#DD2A7B] group-hover:to-[#8134AF] group-hover:text-white group-hover:border-transparent',
    },
    {
      name: 'YouTube',
      description: 'Software tutorials, VMC machining & AI design demos',
      url: siteConfig.socials.youtube,
      icon: FaYoutube,
      hoverCard:
        'hover:border-[#FF0000] hover:shadow-[0_14px_34px_rgba(255,0,0,0.32)]',
      hoverIconBg: 'group-hover:bg-[#FF0000] group-hover:text-white group-hover:border-[#FF0000]',
    },
    {
      name: 'WhatsApp',
      description: 'Direct chat for batch timings, fees & syllabus details',
      url: siteConfig.contact.whatsappHref,
      icon: FaWhatsapp,
      hoverCard:
        'hover:border-[#25D366] hover:shadow-[0_14px_34px_rgba(37,211,102,0.32)]',
      hoverIconBg: 'group-hover:bg-[#25D366] group-hover:text-white group-hover:border-[#25D366]',
    },
  ].filter((soc) => Boolean(soc.url && soc.url.trim()));

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-container mx-auto px-4 sm:px-6 space-y-16">
        <div className="space-y-3">
          <AiChipBadge label="Connect With Us" />
          <h1 className="font-heading font-extrabold text-white [.light_&]:text-[#0A1A3F]">
            <SplitTextReveal text="Visit Creative Computers," delay={0.04} immediate />{' '}
            <SplitTextReveal
              text="Ichalkaranji"
              delay={0.14}
              immediate
              className="gradient-text-cyan"
            />
          </h1>
          <p className="text-base text-[#DCE6F7] [.light_&]:text-[#334766] max-w-[65ch]">
            Stop by our training center at Mahasatta Chowk for career counseling, batch schedules,
            or a guided tour of our CAD/CAM &amp; CNC/VMC workstations.
          </p>
        </div>

        {/* Contact Card + Embedded Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 glass-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold text-white [.light_&]:text-[#0A1A3F]">
                Institute Contact Details
              </h2>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#D8403C]/15 border border-[#D8403C]/35 shrink-0">
                  <MapPin className="w-5 h-5 text-[#D8403C]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                    Address
                  </p>
                  <p className="text-sm sm:text-base font-medium mt-0.5 text-white [.light_&]:text-[#0A1A3F]">
                    {siteConfig.contact.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#0B5FB5]/20 [.light_&]:bg-[#0B5FB5]/10 border border-[#29B6FF]/35 shrink-0">
                  <Phone className="w-5 h-5 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="text-base sm:text-lg font-bold text-white [.light_&]:text-[#0A1A3F] hover:text-[#29B6FF] transition-colors"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              {hasVerifiedEmail() && (
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-[#0B5FB5]/20 [.light_&]:bg-[#0B5FB5]/10 border border-[#29B6FF]/35 shrink-0">
                    <Mail className="w-5 h-5 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                      Email
                    </p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="text-sm font-medium break-all text-white [.light_&]:text-[#0A1A3F] hover:text-[#29B6FF] transition-colors"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#D8403C]/15 border border-[#D8403C]/35 shrink-0">
                  <Clock className="w-5 h-5 text-[#D8403C]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                    Working Hours
                  </p>
                  <p className="text-sm mt-0.5 text-[#DCE6F7] [.light_&]:text-[#334766]">
                    {siteConfig.contact.workingHours}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/15 [.light_&]:border-[#0B5FB5]/15">
              <a
                href={siteConfig.contact.phoneHref}
                aria-label="Call Creative Computers"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 btn-primary-red text-sm font-semibold"
              >
                <Phone className="w-4 h-4" />
                <span>Call Us</span>
              </a>
              <a
                href={siteConfig.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Creative Computers"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-[#25D366] hover:bg-[#1ebe5a] text-white text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <FaWhatsapp className="w-5 h-5" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="lg:col-span-7 glass-card overflow-hidden flex flex-col">
            <div className="p-4 sm:p-5 border-b border-white/15 [.light_&]:border-[#0B5FB5]/15 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-base sm:text-lg font-bold text-white [.light_&]:text-[#0A1A3F]">
                  Mahasatta Chowk, Shantinath Jain Mandir, Ichalkaranji
                </h2>
                <p className="text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
                  Interactive Location Map
                </p>
              </div>
              <a
                href={siteConfig.contact.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <Navigation className="w-4 h-4 text-[#29B6FF]" />
                <span>Get Directions</span>
              </a>
            </div>
            <div className="flex-1 min-h-[340px] bg-[#061230]">
              <iframe
                title="Creative Computers Ichalkaranji Google Map"
                src={siteConfig.contact.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[340px] border-0"
              />
            </div>
          </div>
        </div>

        {/* Branded Social Media Cards */}
        {socialCards.length > 0 && (
          <section className="space-y-8">
            <SectionHeading
              eyebrow="Stay Connected"
              title="Follow Creative"
              highlight="Computers"
              subtitle="Explore student designs, CNC/VMC tutorials, and placement updates across our channels."
              theme="dark"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {socialCards.map((soc) => {
                const Icon = soc.icon;
                return (
                  <m.a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit Creative Computers on ${soc.name}`}
                    whileHover={allowHoverLift ? { y: -6 } : undefined}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    className={`group glass-card card-gradient-orbit p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${soc.hoverCard}`}
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`w-16 h-16 rounded-2xl bg-white/10 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 flex items-center justify-center text-white [.light_&]:text-[#0A1A3F] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${soc.hoverIconBg}`}
                      >
                        <Icon className="w-9 h-9" />
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#B8C4DB] [.light_&]:text-[#334766] group-hover:text-[#29B6FF] transition-colors" />
                    </div>

                    <div>
                      <h3 className="font-heading text-lg font-bold text-white [.light_&]:text-[#0A1A3F]">
                        {soc.name}
                      </h3>
                      <p className="text-xs text-[#DCE6F7] [.light_&]:text-[#334766] mt-1 leading-relaxed">
                        {soc.description}
                      </p>
                    </div>
                  </m.a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ContactPage;
