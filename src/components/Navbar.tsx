import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, ScrollProgressBar } from '@/motion';

const PRIMARY_NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Courses', to: '/courses' },
  { label: 'Placement Partners', to: '/placement-partners' },
  { label: 'Alumni', to: '/alumni' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'Contact Us', to: '/contact' },
] as const;

const MORE_NAV_ITEMS = [
  { label: 'Enquiry', to: '/enquiry' },
  { label: 'Online Tests', to: '/online-tests' },
] as const;

const MOBILE_NAV_ITEMS = [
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

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const moreContainerRef = useRef<HTMLDivElement | null>(null);
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);
  const moreItemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);

  const isMoreActive =
    location.pathname === '/enquiry' ||
    location.pathname === '/online-tests' ||
    location.pathname.startsWith('/test/');

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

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
    setMoreOpen(false);
    clearCloseTimer();
    document.body.style.overflow = '';
  }, [location.pathname, location.search, location.hash]);

  useLayoutEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Close desktop "More" dropdown on outside click or ESC
  useEffect(() => {
    if (!moreOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      if (moreContainerRef.current && !moreContainerRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  const focusMoreItem = (index: number) => {
    window.requestAnimationFrame(() => {
      moreItemRefs.current[index]?.focus();
    });
  };

  const handleMoreMouseEnter = () => {
    clearCloseTimer();
    if (!moreOpen) {
      hoverOpenedAtRef.current = Date.now();
      setMoreOpen(true);
    }
  };

  const handleMoreMouseLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setMoreOpen(false);
    }, 120);
  };

  const handleMoreButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    clearCloseTimer();
    if (e.detail > 0) {
      e.currentTarget.blur();
      // Prevent immediate close if hover just opened the menu right before click
      if (moreOpen && Date.now() - hoverOpenedAtRef.current < 350) {
        return;
      }
    }
    setMoreOpen((prev) => !prev);
  };

  const handleMoreButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (moreOpen) {
        setMoreOpen(false);
      } else {
        setMoreOpen(true);
        focusMoreItem(0);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setMoreOpen(true);
      focusMoreItem(0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setMoreOpen(true);
      focusMoreItem(MORE_NAV_ITEMS.length - 1);
    } else if (e.key === 'Escape' && moreOpen) {
      e.preventDefault();
      setMoreOpen(false);
    }
  };

  const handleMoreItemKeyDown = (
    e: React.KeyboardEvent<HTMLAnchorElement>,
    idx: number
  ) => {
    const count = MORE_NAV_ITEMS.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusMoreItem((idx + 1) % count);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusMoreItem((idx - 1 + count) % count);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusMoreItem(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusMoreItem(count - 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setMoreOpen(false);
      moreButtonRef.current?.focus();
    } else if (e.key === 'Tab') {
      setMoreOpen(false);
    }
  };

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

        <div className="site-container h-full flex items-center justify-between gap-4 min-[1360px]:gap-6">
          {/* LEFT: Logo flush with container left edge */}
          <Link
            to="/"
            className="shrink-0 flex items-center rounded-lg press-feedback focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
          >
            <BrandLogo variant="navbar" />
          </Link>

          {/* RIGHT: Menu links flush with container right edge (visible >= 1280px / xl) */}
          <nav
            className="hidden xl:flex items-center gap-4 min-[1360px]:gap-5 2xl:gap-6"
            aria-label="Primary Navigation"
          >
            {PRIMARY_NAV_ITEMS.map((item) => (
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
                className="nav-item-link press-feedback relative px-0 py-2 text-[14px] min-[1360px]:text-[14.5px] 2xl:text-[15.5px] font-medium whitespace-nowrap transition-colors duration-200 rounded-md"
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="nav-link-underline absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#29B6FF] to-[#0B5FB5]"
                />
              </NavLink>
            ))}

            {/* Desktop "More" Dropdown (Enquiry + Online Tests) */}
            <div
              ref={moreContainerRef}
              onMouseEnter={handleMoreMouseEnter}
              onMouseLeave={handleMoreMouseLeave}
              onBlur={(e) => {
                const nextFocused = e.relatedTarget as Node | null;
                if (nextFocused && !moreContainerRef.current?.contains(nextFocused)) {
                  setMoreOpen(false);
                }
              }}
              className="relative"
            >
              <button
                ref={moreButtonRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                aria-controls="nav-more-menu"
                aria-current={isMoreActive ? 'page' : undefined}
                onClick={handleMoreButtonClick}
                onKeyDown={handleMoreButtonKeyDown}
                style={{
                  color: isMoreActive || moreOpen ? '#29B6FF' : '#FFFFFF',
                }}
                className="nav-item-link press-feedback relative inline-flex items-center gap-1 px-0 py-2 text-[14px] min-[1360px]:text-[14.5px] 2xl:text-[15.5px] font-medium whitespace-nowrap transition-colors duration-200 rounded-md"
              >
                <span>More</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className={`nav-link-underline absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#29B6FF] to-[#0B5FB5] ${
                    isMoreActive ? '!scale-x-100' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <m.div
                    id="nav-more-menu"
                    role="menu"
                    aria-label="More pages"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    transition={{ duration: 0.16, ease: MOTION_EASE }}
                    className="absolute right-0 top-full mt-2 w-48 rounded-[14px] bg-[#061230] border border-[#29B6FF]/30 shadow-[0_16px_36px_rgba(6,18,48,0.5)] p-1.5 z-50"
                  >
                    {MORE_NAV_ITEMS.map((subItem, idx) => {
                      const subActive =
                        subItem.to === '/online-tests'
                          ? location.pathname === '/online-tests' ||
                            location.pathname.startsWith('/test/')
                          : location.pathname === subItem.to;

                      return (
                        <Link
                          key={subItem.to}
                          ref={(el) => {
                            moreItemRefs.current[idx] = el;
                          }}
                          to={subItem.to}
                          role="menuitem"
                          onClick={() => setMoreOpen(false)}
                          onKeyDown={(e) => handleMoreItemKeyDown(e, idx)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] ${
                            subActive
                              ? 'bg-[#0B5FB5]/35 text-[#29B6FF]'
                              : 'text-white hover:bg-white/10 hover:text-[#29B6FF]'
                          }`}
                        >
                          <span>{subItem.label}</span>
                          {subActive && (
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[#29B6FF]"
                            />
                          )}
                        </Link>
                      );
                    })}
                  </m.div>
                )}
              </AnimatePresence>
            </div>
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

      {/* Mobile Full-Screen Navy Overlay (< 1280px): all items in one flat list */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: MOTION_EASE }}
            className="fixed inset-0 z-50 xl:hidden flex flex-col justify-between p-6 bg-[#061230] text-white"
          >
            <div className="flex items-center justify-between shrink-0">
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

            <nav
              className="flex flex-col gap-1 my-auto py-3 overflow-y-auto"
              aria-label="Mobile Navigation"
            >
              {MOBILE_NAV_ITEMS.map((item, idx) => (
                <m.div
                  key={item.to}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: MOTION_DURATION.micro,
                    delay: reducedMotion ? 0 : idx * 0.03,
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
                    className="nav-mobile-link block py-2.5 sm:py-3 px-2 font-heading text-xl sm:text-2xl font-bold transition-colors border-b border-white/12 press-feedback rounded-md"
                  >
                    {item.label}
                  </NavLink>
                </m.div>
              ))}
            </nav>

            <p className="text-xs text-[#B8C4DB] pt-2 shrink-0">
              Creative Computers, Ichalkaranji • Master in Training &amp; Placement
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};
