import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { FaInstagram, FaLinkedin, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { BrandLogo } from './BrandLogo';
import {
  FOUNDED_YEAR,
  buildDepartmentMailtoHref,
  getContactEmailById,
  siteConfig,
} from '@/config/siteConfig';
import { COURSES } from '@/data/courses';
import { TRUST_BADGE_TEXT, getFooterAboutSummary } from '@/data/aboutContent';

const FOOTER_QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Courses', to: '/courses' },
  { label: 'Placement Partners', to: '/placement-partners' },
  { label: 'Alumni', to: '/alumni' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'Online Tests', to: '/online-tests' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Enquiry', to: '/enquiry' },
] as const;

export const Footer: React.FC = () => {
  const footerSummary = getFooterAboutSummary();
  const infoEmail = getContactEmailById('info');
  const admissionsEmail = getContactEmailById('admissions');
  const seenAddresses = new Set<string>();
  const footerEmails = [infoEmail, admissionsEmail].filter(
    (entry): entry is NonNullable<typeof entry> => {
      if (!entry) return false;
      const addr = entry.address.trim().toLowerCase();
      if (!addr || seenAddresses.has(addr)) return false;
      seenAddresses.add(addr);
      return true;
    }
  );

  const socialItems = [
    {
      name: 'LinkedIn',
      href: siteConfig.socials.linkedin,
      icon: FaLinkedin,
      hoverClass: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white',
    },
    {
      name: 'Instagram',
      href: siteConfig.socials.instagram,
      icon: FaInstagram,
      hoverClass:
        'hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-transparent hover:text-white',
    },
    {
      name: 'YouTube',
      href: siteConfig.socials.youtube,
      icon: FaYoutube,
      hoverClass: 'hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white',
    },
    {
      name: 'WhatsApp',
      href: siteConfig.contact.whatsappHref,
      icon: FaWhatsapp,
      hoverClass: 'hover:bg-[#25D366] hover:border-[#25D366] hover:text-white',
    },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  return (
    <footer
      data-surface="dark"
      className="relative z-10 border-t border-white/10 dark-section-bg surface-dark text-[#DCE6F7]"
    >
      <div className="site-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/">
              <BrandLogo variant="dark-surface" />
            </Link>
            <p className="text-sm font-semibold text-[#29B6FF]">
              {siteConfig.brand.primaryTagline}
            </p>
            <p className="text-sm leading-relaxed text-[#B8C4DB]">{footerSummary}</p>
            <p className="text-xs font-semibold text-white">{TRUST_BADGE_TEXT}</p>
            <div className="flex items-center gap-2.5 pt-2">
              {socialItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Creative Computers on ${item.name}`}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border border-white/15 bg-white/5 text-white transition-all duration-200 hover:scale-105 press-feedback ${item.hoverClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Explore / Quick Links Column */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[#DCE6F7] hover:text-[#29B6FF] transition-colors rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Courses Column */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Our {COURSES.length} Courses
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {COURSES.map((course) => (
                <li key={course.id}>
                  <Link
                    to={`/courses#${course.id}`}
                    className="text-[#DCE6F7] hover:text-[#29B6FF] transition-colors line-clamp-1 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
                  >
                    {course.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Reach Us
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF9C99] shrink-0 mt-1" aria-hidden="true" />
                <span className="text-[#DCE6F7]">{siteConfig.contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#29B6FF] shrink-0" aria-hidden="true" />
                <a
                  href={siteConfig.contact.phoneHref}
                  className="font-semibold text-white hover:text-[#29B6FF] transition-colors"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              {footerEmails.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#29B6FF] shrink-0" aria-hidden="true" />
                  <a
                    href={buildDepartmentMailtoHref(entry)}
                    aria-label={`Email ${entry.label} at ${entry.address}`}
                    className="truncate text-[#DCE6F7] hover:text-[#29B6FF] transition-colors"
                  >
                    {entry.address}
                  </a>
                </li>
              ))}
              {footerEmails.length > 0 && (
                <li>
                  <Link
                    to="/contact#write-to-us"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#29B6FF] hover:underline rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
                  >
                    <span>More contacts</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#FF9C99] shrink-0 mt-1" aria-hidden="true" />
                <span className="text-xs text-[#B8C4DB]">{siteConfig.contact.workingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8C4DB]">
          <p>
            &copy; {new Date().getFullYear()} Creative Computers, Ichalkaranji. Since{' '}
            {FOUNDED_YEAR}. All rights reserved.
          </p>
          <p className="font-semibold text-[#29B6FF]">Now Learn with Advanced AI Technology</p>
        </div>
      </div>
    </footer>
  );
};
