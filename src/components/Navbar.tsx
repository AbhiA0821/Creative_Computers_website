import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { Menu, Moon, Phone, Sun, X, ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { siteConfig } from '@/config/siteConfig';
import { ThemeMode } from '@/hooks/useTheme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, ScrollProgressBar } from '@/motion';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Enquiry', to: '/enquiry' },
] as const;

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ theme, onToggleTheme }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        style={{
          backgroundColor: 'var(--nav-bg)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: scrolled ? 'none' : '1px solid var(--nav-border)',
          boxShadow: scrolled ? '0 10px 30px rgba(6, 18, 48, 0.28)' : 'none',
        }}
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled ? 'h-16' : 'h-20'
        }`}
      >
        {/* Top thin scroll-progress bar via useScroll + useSpring */}
        <ScrollProgressBar className="absolute top-0 left-0 z-10" />

        <div className="max-w-container mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="shrink-0 rounded-lg press-feedback focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
          >
            <BrandLogo variant="navbar" />
          </Link>

          {/* Desktop Navigation — Self-contained --nav-text & --nav-text-hover */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                style={({ isActive }) => ({
                  color: isActive ? 'var(--nav-text-hover)' : 'var(--nav-text)',
                })}
                className="nav-item-link press-feedback relative px-3.5 py-2 text-[15px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] rounded-md"
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="nav-link-underline absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#29B6FF] to-[#0B5FB5]"
                />
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              style={{
                backgroundColor: 'var(--nav-toggle-bg)',
                borderColor: 'var(--nav-toggle-border)',
                color: 'var(--nav-text-hover)',
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center border hover:border-[#29B6FF] transition-colors press-feedback"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <span className={`hidden sm:inline-flex relative ${reducedMotion ? '' : 'animate-enquire-pulse'}`}>
              <Link
                to="/enquiry"
                className="inline-flex items-center gap-2 px-5 py-2.5 btn-primary-red text-sm font-semibold text-white"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </span>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              style={{
                backgroundColor: 'var(--nav-toggle-bg)',
                borderColor: 'var(--nav-toggle-border)',
                color: 'var(--nav-text)',
              }}
              className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center border press-feedback"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Thin gradient (cyan to red) bottom border appearing on scroll */}
        <div
          aria-hidden="true"
          className={`absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C] transition-opacity duration-300 ${
            scrolled ? 'opacity-90' : 'opacity-0'
          }`}
        />
      </header>

      {/* Mobile Full-Screen Overlay (white on navy in dark, navy on white in light) */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: MOTION_EASE }}
            style={{
              backgroundColor: 'var(--nav-mobile-bg)',
              color: 'var(--nav-text)',
            }}
            className="fixed inset-0 z-50 lg:hidden flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <BrandLogo variant="navbar" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                style={{
                  backgroundColor: 'var(--nav-toggle-bg)',
                  borderColor: 'var(--nav-toggle-border)',
                  color: 'var(--nav-text)',
                }}
                className="w-12 h-12 rounded-full flex items-center justify-center border hover:bg-[#D8403C] hover:text-white transition-colors press-feedback"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex flex-col gap-2 my-auto" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item, idx) => (
                <m.div
                  key={item.to}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: MOTION_DURATION.micro,
                    delay: reducedMotion ? 0 : idx * 0.04,
                    ease: MOTION_EASE,
                  }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    style={({ isActive }) => ({
                      color: isActive ? 'var(--nav-text-hover)' : 'var(--nav-text)',
                      borderBottomColor: 'var(--nav-mobile-divider)',
                    })}
                    className="block py-3 px-2 font-heading text-2xl font-bold transition-colors border-b press-feedback"
                  >
                    {item.label}
                  </NavLink>
                </m.div>
              ))}
            </nav>

            <div className="space-y-3 pt-4">
              <Link
                to="/enquiry"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 btn-primary-red font-semibold text-white"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={siteConfig.contact.phoneHref}
                style={{ color: 'var(--nav-text)' }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[12px] border-[1.5px] border-[#29B6FF] font-semibold hover:bg-[#29B6FF] hover:text-[#061230] transition-colors press-feedback"
              >
                <Phone className="w-4 h-4" />
                <span>Call {siteConfig.contact.phoneDisplay}</span>
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};
