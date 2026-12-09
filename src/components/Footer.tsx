import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { FaLinkedin, FaInstagram, FaYoutube, FaWhatsapp } from 'react-icons/fa';
import { BrandLogo } from './BrandLogo';
import {
  FOUNDED_YEAR,
  hasVerifiedEmail,
  siteConfig,
} from '@/config/siteConfig';
import { COURSES } from '@/data/courses';
import { TRUST_BADGE_TEXT, getFooterAboutSummary } from '@/data/aboutContent';

export const Footer: React.FC = () => {
  const footerSummary = getFooterAboutSummary();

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
    <footer className="relative z-10 border-t border-white/10 [.light_&]:border-[#0B5FB5]/15 bg-[#061230] [.light_&]:bg-[#E8EDF5] text-[#DCE6F7] [.light_&]:text-[#334766]">
      <div className="max-w-container mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/">
              <BrandLogo />
            </Link>
            <p className="text-sm font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
              {siteConfig.brand.primaryTagline}
            </p>
            <p className="text-sm leading-relaxed text-[#B8C4DB] [.light_&]:text-[#334766]">
              {footerSummary}
            </p>
            <p className="text-xs font-semibold text-[#DCE6F7] [.light_&]:text-[#0A1A3F]">
              {TRUST_BADGE_TEXT}
            </p>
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
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border border-white/15 [.light_&]:border-[#0B5FB5]/20 bg-white/5 [.light_&]:bg-white text-white [.light_&]:text-[#0A1A3F] transition-all duration-200 hover:scale-105 press-feedback ${item.hoverClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white [.light_&]:text-[#0A1A3F] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Workshops', to: '/workshops' },
                { label: 'Contact Us', to: '/contact' },
                { label: 'Enquiry & Admissions', to: '/enquiry' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#DCE6F7] [.light_&]:text-[#334766] hover:text-[#29B6FF] [.light_&]:hover:text-[#0B5FB5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Courses Column */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white [.light_&]:text-[#0A1A3F] mb-4">
              Our {COURSES.length} Courses
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {COURSES.map((course) => (
                <li key={course.id}>
                  <Link
                    to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                    className="text-[#DCE6F7] [.light_&]:text-[#334766] hover:text-[#29B6FF] [.light_&]:hover:text-[#0B5FB5] transition-colors line-clamp-1"
                  >
                    {course.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white [.light_&]:text-[#0A1A3F] mb-4">
              Reach Us
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D8403C] shrink-0 mt-1" />
                <span className="text-[#DCE6F7] [.light_&]:text-[#334766]">
                  {siteConfig.contact.address}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#29B6FF] [.light_&]:text-[#0B5FB5] shrink-0" />
                <a
                  href={siteConfig.contact.phoneHref}
                  className="font-semibold text-white [.light_&]:text-[#0A1A3F] hover:text-[#29B6FF] transition-colors"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              {hasVerifiedEmail() && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#29B6FF] [.light_&]:text-[#0B5FB5] shrink-0" />
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="truncate hover:text-[#29B6FF] transition-colors"
                  >
                    {siteConfig.contact.email}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D8403C] shrink-0 mt-1" />
                <span className="text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
                  {siteConfig.contact.workingHours}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 [.light_&]:border-[#0B5FB5]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
          <p>
            &copy; {new Date().getFullYear()} Creative Computers, Ichalkaranji. Since{' '}
            {FOUNDED_YEAR}. All rights reserved.
          </p>
          <p className="font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
            Now Learn with Advanced AI Technology
          </p>
        </div>
      </div>
    </footer>
  );
};
