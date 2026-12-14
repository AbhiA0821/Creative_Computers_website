import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, ScrollProgressBar } from '@/motion';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Courses', to: '/courses' },
  { label: 'Placement Partners', to: '/placement-partners' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Enquiry', to: '/enquiry' },
] as const;

export const Navbar: React.FC = () => {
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

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--nav-h', scrolled ? '64px' : '80px');
  }, [scrolled]);

  const closeMobileMenu = () => {
    document.body.style.overflow = '';
    setMobileOpen(false);
  };

  useLayoutEffect(() => {
    setMobileOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname, location.search, location.hash]);

  useLayoutEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        style={{
          backgroundColor: 'rgba(6, 18, 48, 0.92)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderBottom: scrolled ? 'none' : '1px solid rgba(41, 182, 255, 0.2)',
          boxShadow: scrolled ? '0 10px 30px rgba(6, 18, 48, 0.28)' : 'none',
        }}
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled ? 'h-16' : 'h-20'
        }`}
      >
        {/* Top thin scroll-progress bar */}
        <ScrollProgressBar className="absolute top-0 left-0 z-10" />

        <div className="site-container h-full flex items-center justify-between gap-6">
          {/* LEFT: Logo flush with container left edge */}
          <Link
            to="/"
            className="shrink-0 flex items-center rounded-lg press-feedback focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
          >
            <BrandLogo variant="navbar" />
          </Link>

          {/* RIGHT: Menu links flush with container right edge (visible >= 1280px / xl) */}
          <nav
            className="hidden xl:flex items-center gap-5 2xl:gap-7"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                }}
                style={({ isActive }) => ({
                  color: isActive ? '#29B6FF' : '#FFFFFF',
                })}
                className="nav-item-link press-feedback relative px-0 py-2 text-[14.5px] 2xl:text-[15.5px] font-medium whitespace-nowrap transition-colors duration-200 rounded-md"
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="nav-link-underline absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#29B6FF] to-[#0B5FB5]"
                />
              </NavLink>
            ))}
          </nav>

          {/* Below 1280px: Mobile menu trigger flush right */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden w-11 h-11 rounded-full flex items-center justify-center bg-white/10 border border-white/20 text-white hover:border-[#29B6FF] transition-colors press-feedback"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Thin gradient (cyan to red) bottom border appearing on scroll */}
        <div
          aria-hidden="true"
          className={`absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C] transition-opacity duration-300 ${
            scrolled ? 'opacity-90' : 'opacity-0'
          }`}
        />
      </header>

      {/* Mobile Full-Screen Navy Overlay (< 1280px): clean links + large close button */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: MOTION_EASE }}
            className="fixed inset-0 z-50 xl:hidden flex flex-col justify-between p-6 bg-[#061230] text-white"
          >
            <div className="flex items-center justify-between">
              <BrandLogo variant="dark-surface" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="w-12 h-12 rounded-full flex items-center justify-center bg-white/10 border border-white/20 text-white hover:bg-[#D8403C] hover:border-[#D8403C] transition-colors press-feedback"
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
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      closeMobileMenu();
                    }}
                    style={({ isActive }) => ({
                      color: isActive ? '#29B6FF' : '#FFFFFF',
                    })}
                    className="nav-mobile-link block py-3.5 px-2 font-heading text-2xl font-bold transition-colors border-b border-white/12 press-feedback rounded-md"
                  >
                    {item.label}
                  </NavLink>
                </m.div>
              ))}
            </nav>

            <p className="text-xs text-[#B8C4DB] pt-2">
              Creative Computers, Ichalkaranji • Master in Training &amp; Placement
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};
