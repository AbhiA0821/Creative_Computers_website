import React, { useRef, useState } from 'react';
import { m } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Copy,
  ExternalLink,
  GraduationCap,
  LifeBuoy,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Shield,
} from 'lucide-react';
import { FaInstagram, FaLinkedin, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import {
  ContactEmailId,
  buildDepartmentMailtoHref,
  getPrimaryContactEmail,
  getVisibleContactEmails,
  siteConfig,
} from '@/config/siteConfig';
import { AiChipBadge } from '@/components/AiChipBadge';
import { SectionHeading } from '@/components/SectionHeading';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, SplitTextReveal, useSmartInView } from '@/motion';

function getDepartmentIcon(id: ContactEmailId) {
  switch (id) {
    case 'admissions':
      return GraduationCap;
    case 'courses':
      return BookOpen;
    case 'support':
      return LifeBuoy;
    case 'careers':
      return Briefcase;
    case 'admin':
      return Shield;
    default:
      return Mail;
  }
}

const ContactPage: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const allowHoverLift = isDesktop && !isTouch && !reducedMotion;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const emailsGridRef = useRef<HTMLDivElement | null>(null);
  const emailsVisible = useSmartInView(emailsGridRef);
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  const visibleEmails = getVisibleContactEmails();
  const primaryEmail = getPrimaryContactEmail();
  const primaryEmailHref = primaryEmail
    ? buildDepartmentMailtoHref(primaryEmail)
    : siteConfig.contact.emailHref;
  const primaryEmailAddress = primaryEmail?.address ?? siteConfig.contact.email;

  const handleCopyEmail = async (id: string, address: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = address;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopiedId(id);
        window.setTimeout(() => {
          setCopiedId((prev) => (prev === id ? null : prev));
        }, 2000);
      } catch {
        setCopiedId(null);
      }
    }
  };

  const socialCards = [
    {
      name: 'LinkedIn',
      description: 'Industry updates, alumni placements & career guidance',
      url: siteConfig.socials.linkedin,
      icon: FaLinkedin,
      hoverCard:
        'hover:border-[#0A66C2] hover:shadow-[0_14px_34px_rgba(10,102,194,0.18)]',
      hoverIconBg: 'group-hover:bg-[#0A66C2] group-hover:text-white group-hover:border-[#0A66C2]',
    },
    {
      name: 'Instagram',
      description: 'Daily CAD/CNC reels, lab snapshots & student projects',
      url: siteConfig.socials.instagram,
      icon: FaInstagram,
      hoverCard:
        'hover:border-[#DD2A7B] hover:shadow-[0_14px_34px_rgba(221,42,123,0.18)]',
      hoverIconBg:
        'group-hover:bg-gradient-to-tr group-hover:from-[#F58529] group-hover:via-[#DD2A7B] group-hover:to-[#8134AF] group-hover:text-white group-hover:border-transparent',
    },
    {
      name: 'YouTube',
      description: 'Software tutorials, VMC machining & AI design demos',
      url: siteConfig.socials.youtube,
      icon: FaYoutube,
      hoverCard:
        'hover:border-[#FF0000] hover:shadow-[0_14px_34px_rgba(255,0,0,0.16)]',
      hoverIconBg: 'group-hover:bg-[#FF0000] group-hover:text-white group-hover:border-[#FF0000]',
    },
    {
      name: 'WhatsApp',
      description: 'Direct chat for batch timings, fees & syllabus details',
      url: siteConfig.contact.whatsappHref,
      icon: FaWhatsapp,
      hoverCard:
        'hover:border-[#25D366] hover:shadow-[0_14px_34px_rgba(37,211,102,0.18)]',
      hoverIconBg: 'group-hover:bg-[#25D366] group-hover:text-white group-hover:border-[#25D366]',
    },
  ].filter((soc) => Boolean(soc.url && soc.url.trim()));

  return (
    <div className="pt-28 pb-20">
      <div className="site-container space-y-16">
        <div className="space-y-3">
          <AiChipBadge label="Connect With Us" />
          <h1 className="font-heading font-extrabold text-[#0A1A3F]">
            <SplitTextReveal text="Visit Creative Computers," delay={0.04} immediate />{' '}
            <SplitTextReveal
              text="Ichalkaranji"
              delay={0.14}
              immediate
              className="text-gradient"
            />
          </h1>
          <p className="text-base text-[#334766] max-w-[65ch]">
            Stop by our training center at Mahasatta Chowk for career counseling, batch schedules,
            or a guided tour of our CAD/CAM &amp; CNC/VMC workstations.
          </p>
        </div>

        {/* Contact Card + Embedded Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 light-card p-6 sm:p-8 flex flex-col justify-between space-y-6 overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold text-[#0A1A3F]">
                Institute Contact Details
              </h2>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#D8403C]/12 border border-[#D8403C]/30 shrink-0">
                  <MapPin className="w-5 h-5 text-[#D8403C]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5]">
                    Address
                  </p>
                  <p className="text-sm sm:text-base font-medium mt-0.5 text-[#0A1A3F]">
                    {siteConfig.contact.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#0B5FB5]/10 border border-[#0B5FB5]/25 shrink-0">
                  <Phone className="w-5 h-5 text-[#0B5FB5]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5]">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="text-base sm:text-lg font-bold text-[#0A1A3F] hover:text-[#0B5FB5] transition-colors"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#0B5FB5]/10 border border-[#0B5FB5]/25 shrink-0">
                  <Mail className="w-5 h-5 text-[#0B5FB5]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5]">
                    Email
                  </p>
                  <a
                    href={primaryEmailHref}
                    className="text-sm sm:text-base font-bold text-[#0A1A3F] hover:text-[#0B5FB5] transition-colors break-all"
                  >
                    {primaryEmailAddress}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#D8403C]/12 border border-[#D8403C]/30 shrink-0">
                  <Clock className="w-5 h-5 text-[#D8403C]" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5]">
                    Working Hours
                  </p>
                  <p className="text-sm mt-0.5 text-[#334766]">{siteConfig.contact.workingHours}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#0B5FB5]/12">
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
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <FaWhatsapp className="w-5 h-5" />
                <span>WhatsApp Us</span>
              </a>
              <a
                href={primaryEmailHref}
                aria-label={`Email Creative Computers (${primaryEmailAddress})`}
                className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <Mail className="w-4 h-4" />
                <span>Email Us ({primaryEmailAddress})</span>
              </a>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="lg:col-span-7 light-card overflow-hidden flex flex-col">
            <div className="p-4 sm:p-5 border-b border-[#0B5FB5]/12 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-base sm:text-lg font-bold text-[#0A1A3F]">
                  {siteConfig.contact.address}
                </h2>
                <p className="text-xs text-[#475569]">Interactive Location Map</p>
              </div>
              <a
                href={siteConfig.contact.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <Navigation className="w-4 h-4 text-[#7FD8FF]" />
                <span>Get Directions</span>
              </a>
            </div>
            <div className="flex-1 min-h-[340px] bg-[#E8EDF5]">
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

        {/* Write to Us — Department Emails Grid */}
        {visibleEmails.length > 0 && (
          <section id="write-to-us" className="scroll-mt-24 space-y-6">
            <div className="space-y-3">
              <SectionHeading
                eyebrow="Department Contacts"
                title="Write to"
                highlight="Us"
              />
              <p className="text-base text-[#334766] font-medium">
                For the fastest reply, call or WhatsApp us on{' '}
                <a
                  href={siteConfig.contact.phoneHref}
                  className="font-bold text-[#0B5FB5] hover:underline"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
                .
              </p>
            </div>

            <div
              ref={emailsGridRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
            >
              {visibleEmails.map((entry, idx) => {
                const Icon = getDepartmentIcon(entry.id);
                const isCopied = copiedId === entry.id;
                const mailtoHref = buildDepartmentMailtoHref(entry);

                return (
                  <m.div
                    key={entry.id}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={emailsVisible ? { opacity: 1, y: 0 } : undefined}
                    transition={{
                      duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                      delay: reducedMotion ? 0 : idx * stagger,
                      ease: MOTION_EASE,
                    }}
                    className="h-full"
                  >
                    <div className="group h-full light-card card-gradient-orbit p-6 flex flex-col justify-between overflow-hidden">
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />

                      <div className="space-y-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shadow-md transition-transform duration-300 group-hover:-translate-y-0.5">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>

                        <div>
                          <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">
                            {entry.label}
                          </h3>
                          <p className="text-sm text-[#334766] mt-1">{entry.purpose}</p>
                        </div>

                        <p className="text-sm font-semibold text-[#0B5FB5] break-all pt-1">
                          {entry.address}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#0B5FB5]/10 flex flex-wrap items-center gap-2.5">
                        <a
                          href={mailtoHref}
                          aria-label={`Send Email to ${entry.label} (${entry.address})`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-xs sm:text-sm font-semibold transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send Email</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleCopyEmail(entry.id, entry.address)}
                          aria-label={`Copy ${entry.label} email address`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#0B5FB5]/25 bg-[#F4F8FF] hover:border-[#29B6FF] text-xs sm:text-sm font-semibold text-[#0A1A3F] transition-colors shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#0B5FB5]" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </m.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Branded Social Media Cards */}
        {socialCards.length > 0 && (
          <section className="space-y-8">
            <SectionHeading
              eyebrow="Stay Connected"
              title="Follow Creative"
              highlight="Computers"
              subtitle="Explore student designs, CNC/VMC tutorials, and placement updates across our channels."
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
                    className={`group light-card card-gradient-orbit p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${soc.hoverCard}`}
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`w-16 h-16 rounded-2xl bg-[#F4F8FF] border border-[#0B5FB5]/18 flex items-center justify-center text-[#0A1A3F] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${soc.hoverIconBg}`}
                      >
                        <Icon className="w-9 h-9" />
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#475569] group-hover:text-[#0B5FB5] transition-colors" />
                    </div>

                    <div>
                      <h3 className="font-heading text-lg font-bold text-[#0A1A3F]">{soc.name}</h3>
                      <p className="text-xs text-[#334766] mt-1 leading-relaxed">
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
