import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import {
  ArrowDownUp,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { COURSES, CourseCategory, CourseItem, formatFeeInr } from '@/data/courses';
import { getCourseIcon } from '@/data/courseIcons';
import { siteConfig } from '@/config/siteConfig';
import { AiChipBadge } from '@/components/AiChipBadge';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_EASE, SplitTextReveal, useSmartInView } from '@/motion';

const CATEGORIES: ('All' | CourseCategory)[] = [
  'All',
  'CAD',
  'CAM & CNC',
  'CAE & Visualization',
  'AI & Smart Tech',
];

type DetailTab = 'overview' | 'modules' | 'outcomes';
type FeeSort = 'default' | 'asc' | 'desc';

/**
 * Counts up a course fee over 0.8s (ease-out) inside the Details Window modal,
 * or shows the final amount immediately when prefers-reduced-motion is enabled.
 */
const ModalFeeCountUp: React.FC<{ amount: number; triggerKey: string }> = ({
  amount,
  triggerKey,
}) => {
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(reducedMotion ? amount : 0);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(amount);
      return;
    }

    setDisplayValue(0);
    const duration = 800;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(amount * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(amount);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [amount, triggerKey, reducedMotion]);

  return <span>{formatFeeInr(displayValue)}</span>;
};

interface CourseDetailsWindowProps {
  course: CourseItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentIndex: number;
  totalCount: number;
}

const CourseDetailsWindow: React.FC<CourseDetailsWindowProps> = ({
  course,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}) => {
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setActiveTab('overview');
    setDragOffsetY(0);
  }, [course?.id]);

  // Body scroll lock, focus save/restore, focus trap, and keyboard navigation (ESC / Arrows)
  useEffect(() => {
    if (!course) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [course, onClose, onPrev, onNext]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const el = dialogRef.current;
    if (!el || el.scrollTop > 4) return;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null) return;
    const deltaY = e.touches[0].clientY - touchStartYRef.current;
    if (deltaY > 0) {
      setDragOffsetY(Math.min(deltaY, 180));
    }
  };

  const handleTouchEnd = () => {
    if (touchStartYRef.current === null) return;
    if (dragOffsetY > 90) {
      onClose();
    }
    setDragOffsetY(0);
    touchStartYRef.current = null;
  };

  if (typeof document === 'undefined') return null;

  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 640;

  return createPortal(
    <AnimatePresence>
      {course && (
        <m.div
          key="course-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: MOTION_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#030B1D]/82"
        >
          <m.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-details-title"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : isMobileViewport
                  ? { opacity: 0, y: '100%' }
                  : { opacity: 0, scale: 0.98 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : isMobileViewport
                  ? { opacity: 1, y: 0 }
                  : { opacity: 1, scale: 1 }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            style={{
              transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
            }}
            className="surface-dark w-full sm:max-w-[880px] max-h-[88vh] sm:max-h-[85vh] overflow-y-auto rounded-t-[20px] sm:rounded-[20px] bg-[#0A1A3F]/95 border border-white/15 shadow-[0_28px_72px_rgba(2,8,24,0.85)] text-white p-5 sm:p-8 focus:outline-none"
          >
            {/* Mobile bottom-sheet swipe handle */}
            <div className="sm:hidden flex justify-center pb-3" aria-hidden="true">
              <span className="h-1.5 w-12 rounded-full bg-white/25" />
            </div>

            {/* Top Controls: Prev / Counter / Next + Close */}
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/12">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous course"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-[#DCE6F7] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <span className="text-xs font-medium text-[#B8C4DB] px-1">
                  {currentIndex + 1} / {totalCount}
                </span>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next course"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-[#DCE6F7] transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close course details"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-[#D8403C] border border-white/15 hover:border-[#D8403C] flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Course Header + Standard Fee */}
            <div className="mt-5 flex flex-col md:flex-row md:items-start justify-between gap-5">
              <div className="space-y-2.5 flex-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0B3A7A]/70 border border-[#29B6FF]/45 text-[#7FD8FF]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {course.category}
                </span>
                <h2
                  id="course-details-title"
                  className="font-heading text-2xl sm:text-3xl font-extrabold text-white leading-tight"
                >
                  {course.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium bg-white/10 border border-white/15 text-[#DCE6F7]">
                    <Clock className="w-4 h-4 text-[#29B6FF]" aria-hidden="true" />
                    {course.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium bg-white/10 border border-white/15 text-[#DCE6F7]">
                    <Award className="w-4 h-4 text-[#7FD8FF]" aria-hidden="true" />
                    {course.level}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl p-4 sm:p-5 bg-[#061230]/80 border border-[#29B6FF]/30 md:min-w-[260px] space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7FD8FF]">
                  {siteConfig.courses.feeLabel}
                </p>
                <p className="font-heading font-extrabold text-3xl sm:text-4xl text-gradient">
                  <ModalFeeCountUp amount={course.feeInr} triggerKey={course.id} />
                </p>
                <p className="text-xs text-[#B8C4DB] leading-relaxed">
                  {siteConfig.courses.feeNote}
                </p>
              </div>
            </div>

            <p className="mt-5 text-base text-[#DCE6F7] leading-relaxed">{course.shortDesc}</p>

            {/* Tools */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B8C4DB] mr-1">
                <Wrench className="w-3.5 h-3.5 text-[#29B6FF]" aria-hidden="true" />
                Tools:
              </span>
              {course.tools.map((tool) => (
                <span
                  key={tool}
                  className="px-3 py-1 rounded-lg text-xs sm:text-sm font-medium bg-white/10 border border-white/15 text-white"
                >
                  {tool}
                </span>
              ))}
            </div>

            {/* Tabs: Overview | Modules | Outcomes (250ms cross-fade) */}
            <div className="mt-6 space-y-4">
              <div
                role="tablist"
                aria-label={`${course.name} information tabs`}
                className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#061230]/80 border border-white/15"
              >
                {(
                  [
                    { id: 'overview', label: 'Overview' },
                    { id: 'modules', label: 'Modules' },
                    { id: 'outcomes', label: 'Outcomes' },
                  ] as const
                ).map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        selected
                          ? 'bg-[#0B5FB5] text-white'
                          : 'text-[#DCE6F7] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="min-h-[130px] rounded-2xl p-4 sm:p-5 bg-white/5 border border-white/10">
                <m.div
                  key={activeTab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25, ease: MOTION_EASE }}
                  role="tabpanel"
                  className="text-base text-[#DCE6F7] leading-relaxed"
                >
                  {activeTab === 'overview' && (
                    <div className="space-y-3">
                      <p className="flex items-start gap-2.5">
                        <Cpu
                          className="w-5 h-5 text-[#29B6FF] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="text-white">AI Technology Integration: </strong>
                          {course.aiIntegration}
                        </span>
                      </p>
                      <p>
                        <strong className="text-white">Included Platforms: </strong>
                        {course.tools.join(', ')}
                      </p>
                    </div>
                  )}

                  {activeTab === 'modules' && (
                    <ul className="space-y-2">
                      {course.modules.map((mod, mIdx) => (
                        <li key={mod} className="flex items-start gap-2.5">
                          <span className="font-heading font-bold text-[#7FD8FF] shrink-0">
                            {String(mIdx + 1).padStart(2, '0')}.
                          </span>
                          <span>{mod}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeTab === 'outcomes' && (
                    <ul className="space-y-2">
                      {course.outcomes.map((out) => (
                        <li key={out} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-5 h-5 text-[#29B6FF] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{out}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </m.div>
              </div>
            </div>

            {/* Footer CTAs */}
            <div className="mt-6 pt-5 border-t border-white/12 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
              <a
                href={`${siteConfig.contact.whatsappBaseHref}?text=${encodeURIComponent(
                  `Hello Creative Computers, I would like to enquire about the ${course.name} course and standard fee details.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[12px] bg-[#15803D] hover:bg-[#166534] text-white text-sm sm:text-base font-semibold transition-colors"
              >
                <FaWhatsapp className="w-5 h-5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <Link
                to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 btn-primary-red text-sm sm:text-base font-semibold"
              >
                <span>Enquire About This Course</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

const CoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const gridVisible = useSmartInView(gridRef);

  const rawCategoryParam = searchParams.get('category') || 'All';
  const activeCategory: 'All' | CourseCategory = CATEGORIES.includes(
    rawCategoryParam as 'All' | CourseCategory
  )
    ? (rawCategoryParam as 'All' | CourseCategory)
    : 'All';

  const [feeSort, setFeeSort] = useState<FeeSort>('default');
  const modalPushedHistoryRef = useRef(false);

  const hashId = location.hash.replace(/^#/, '');
  const activeCourse = useMemo(
    () => (hashId ? COURSES.find((c) => c.id === hashId) ?? null : null),
    [hashId]
  );
  const activeCourseId = activeCourse?.id ?? null;

  const filteredCourses = useMemo(
    () =>
      activeCategory === 'All'
        ? COURSES
        : COURSES.filter((course) => course.category === activeCategory),
    [activeCategory]
  );

  const sortedSummaryCourses = useMemo(() => {
    if (feeSort === 'asc') return [...COURSES].sort((a, b) => a.feeInr - b.feeInr);
    if (feeSort === 'desc') return [...COURSES].sort((a, b) => b.feeInr - a.feeInr);
    return COURSES;
  }, [feeSort]);

  const modalList = filteredCourses.length > 0 ? filteredCourses : COURSES;
  const activeCourseIndex = activeCourse
    ? modalList.findIndex((c) => c.id === activeCourse.id)
    : -1;

  const setCategoryFilter = (cat: 'All' | CourseCategory) => {
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  const openCourseModal = useCallback(
    (courseId: string) => {
      modalPushedHistoryRef.current = true;
      navigate({
        pathname: location.pathname,
        search: location.search,
        hash: `#${courseId}`,
      });
    },
    [navigate, location.pathname, location.search]
  );

  const closeCourseModal = useCallback(() => {
    if (modalPushedHistoryRef.current) {
      modalPushedHistoryRef.current = false;
      navigate(-1);
    } else {
      navigate(
        { pathname: location.pathname, search: location.search, hash: '' },
        { replace: true }
      );
    }
  }, [navigate, location.pathname, location.search]);

  const stepModalCourse = useCallback(
    (delta: number) => {
      if (!activeCourseId) return;
      const list = filteredCourses.length > 0 ? filteredCourses : COURSES;
      const idx = list.findIndex((c) => c.id === activeCourseId);
      const baseIndex = idx >= 0 ? idx : 0;
      const next = list[(baseIndex + delta + list.length) % list.length];
      navigate(
        {
          pathname: location.pathname,
          search: location.search,
          hash: `#${next.id}`,
        },
        { replace: true }
      );
    },
    [activeCourseId, filteredCourses, navigate, location.pathname, location.search]
  );

  // Deep link /courses#<id>: ensure card is visible in current filter and scroll it cleanly into view
  useEffect(() => {
    if (!activeCourse) return;
    if (activeCategory !== 'All' && activeCourse.category !== activeCategory) {
      const next = new URLSearchParams(searchParams);
      next.delete('category');
      setSearchParams(next, { replace: true });
    }

    const timer = window.setTimeout(() => {
      const cardEl = document.getElementById(activeCourse.id);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    }, 80);

    return () => window.clearTimeout(timer);
  }, [activeCourse, reducedMotion]);

  const toggleFeeSort = () => {
    setFeeSort((prev) => (prev === 'default' ? 'asc' : prev === 'asc' ? 'desc' : 'default'));
  };

  return (
    <div className="pt-24 pb-14">
      {/* Compact Intro Header + Filter Bar (keeps first row visible above fold at 1366x768) */}
      <section className="pb-5 sm:pb-6">
        <div className="site-container space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="max-w-2xl space-y-1.5">
              <AiChipBadge label={`${COURSES.length} Industry-Focused Programs`} />
              <h1 className="font-heading font-extrabold text-[var(--surface-heading)]">
                <SplitTextReveal text="Our Courses &" delay={0.03} immediate />{' '}
                <SplitTextReveal
                  text="Services"
                  delay={0.1}
                  immediate
                  className="text-gradient"
                />
              </h1>
              <p className="text-base text-[var(--surface-body)] leading-snug max-w-[60ch]">
                Compare CAD, CAM, CNC/VMC/HMC, CAE, Architectural Visualization &amp; AI programs
                with standard fees. Click any card for curriculum modules and career outcomes.
              </p>
            </div>

            <a
              href="#fee-summary"
              className="self-start lg:self-end inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--surface-eyebrow)] hover:underline shrink-0"
            >
              <span>Jump to Fee Summary Table</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Course categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-2 rounded-[12px] text-xs sm:text-sm font-semibold transition-colors press-feedback ${
                    activeCategory === cat
                      ? 'bg-[#0B5FB5] text-white shadow-royal-glow'
                      : 'bg-[var(--surface-chip-bg)] text-[var(--surface-chip-text)] border border-[var(--surface-chip-border)] hover:border-[#29B6FF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <p className="text-sm font-medium text-[var(--surface-secondary)]">
              Showing <span className="font-bold text-[var(--surface-heading)]">{filteredCourses.length}</span> of{' '}
              <span className="font-bold text-[var(--surface-heading)]">{COURSES.length}</span> courses
            </p>
          </div>
        </div>
      </section>

      {/* Equal-Height Compact Card Grid */}
      <section className="pb-14 sm:pb-16">
        <div className="site-container">
          <AnimatePresence mode="wait">
            <m.div
              key={activeCategory}
              ref={gridRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: MOTION_EASE }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 xl:gap-6 items-stretch"
            >
              {filteredCourses.map((course, idx) => {
                const Icon = getCourseIcon(course.id);
                return (
                  <m.div
                    key={course.id}
                    id={course.id}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={gridVisible ? { opacity: 1, y: 0 } : undefined}
                    transition={{
                      duration: isDesktop ? 0.45 : 0.32,
                      delay: reducedMotion ? 0 : Math.min(idx * 0.05, 0.35),
                      ease: MOTION_EASE,
                    }}
                    className="h-full scroll-mt-24"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`View details for ${course.name}`}
                      onClick={() => openCourseModal(course.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openCourseModal(course.id);
                        }
                      }}
                      className="group h-full flex flex-col justify-between p-4 sm:p-5 glass-card cursor-pointer transition-transform duration-200 md:hover:-translate-y-1 md:hover:shadow-[0_18px_36px_rgba(11,95,181,0.22)] focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
                    >
                      <div>
                        {/* Icon + Category */}
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B5FB5] to-[#29B6FF] text-white flex items-center justify-center shadow-md shrink-0 transition-transform duration-200 md:group-hover:scale-105">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-[var(--surface-badge-cyan-bg)] border border-[var(--surface-badge-cyan-border)] text-[var(--surface-badge-cyan-text)]">
                            {course.category}
                          </span>
                        </div>

                        {/* Course Name (max 2 lines, consistent baseline height) */}
                        <h2 className="font-heading text-[1.25rem] font-bold leading-snug text-[var(--surface-heading)] line-clamp-2 min-h-[3.25rem]">
                          {course.name}
                        </h2>

                        {/* One-line tagline (16px) */}
                        <p className="mt-1 text-[16px] text-[var(--surface-body)] line-clamp-1">
                          {course.shortDesc}
                        </p>

                        {/* Duration & Level small chips (>= 14px, compact single/aligned row) */}
                        <div className="mt-2.5 flex items-center gap-1.5 min-h-[2rem]">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[14px] font-medium bg-[var(--surface-chip-bg)] border border-[var(--surface-chip-border)] text-[var(--surface-chip-text)] shrink-0">
                            <Clock className="w-3.5 h-3.5 text-[var(--surface-eyebrow)]" aria-hidden="true" />
                            <span>{course.duration}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[14px] font-medium bg-[var(--surface-chip-bg)] border border-[var(--surface-chip-border)] text-[var(--surface-chip-text)] min-w-0">
                            <Award className="w-3.5 h-3.5 text-[var(--surface-eyebrow)] shrink-0" aria-hidden="true" />
                            <span className="truncate">{course.level}</span>
                          </span>
                        </div>
                      </div>

                      {/* Pinned bottom block: Standard Fee + Footer Actions */}
                      <div className="mt-auto pt-2.5">
                        <div className="pt-2.5 border-t border-[#0B5FB5]/12">
                          <p className="text-[14px] font-semibold uppercase tracking-[0.08em] text-[var(--surface-secondary)]">
                            {siteConfig.courses.feeLabel}
                          </p>
                          <p className="font-heading text-[1.75rem] leading-tight font-extrabold text-gradient">
                            {formatFeeInr(course.feeInr)}
                          </p>
                        </div>

                        <div className="pt-2.5 flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openCourseModal(course.id);
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#0B5FB5]/30 text-sm font-semibold text-[#0A1A3F] hover:border-[#29B6FF] transition-colors"
                          >
                            <span>View Details</span>
                          </button>

                          <Link
                            to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-[10px] bg-[#C6332F] hover:bg-[#B42A26] text-white text-sm font-semibold transition-colors shrink-0"
                          >
                            <span>Enquire</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </m.div>
                );
              })}
            </m.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Compact Fee Summary Table Section */}
      <section
        id="fee-summary"
        className="scroll-mt-24 py-12 sm:py-16 border-t border-[#0B5FB5]/15"
      >
        <div className="site-container space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--surface-eyebrow)]">
                Complete Comparison
              </p>
              <h2 className="mt-1 font-heading font-bold text-[var(--surface-heading)]">
                Course Fee Summary ({COURSES.length} Programs)
              </h2>
            </div>

            <button
              type="button"
              onClick={toggleFeeSort}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--surface-chip-bg)] border border-[var(--surface-chip-border)] text-sm font-semibold text-[var(--surface-chip-text)] hover:border-[#29B6FF] transition-colors press-feedback"
            >
              <ArrowDownUp className="w-4 h-4 text-[var(--surface-eyebrow)]" aria-hidden="true" />
              <span>
                Sort:{' '}
                {feeSort === 'default'
                  ? 'Default Order'
                  : feeSort === 'asc'
                    ? 'Fee Low to High'
                    : 'Fee High to Low'}
              </span>
            </button>
          </div>

          {/* Desktop Compact Table */}
          <div className="hidden md:block glass-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#0B5FB5]/15 text-xs uppercase tracking-wider text-[#475569]">
                  <th className="py-3 px-5 font-semibold">Course Name</th>
                  <th className="py-3 px-5 font-semibold">Duration</th>
                  <th className="py-3 px-5 font-semibold">{siteConfig.courses.feeLabel}</th>
                  <th className="py-3 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B5FB5]/10">
                {sortedSummaryCourses.map((course) => (
                  <tr
                    key={course.id}
                    className="hover:bg-[#F4F8FF] transition-colors"
                  >
                    <td className="py-3 px-5 font-heading font-bold text-[var(--surface-heading)]">
                      <button
                        type="button"
                        onClick={() => openCourseModal(course.id)}
                        className="text-left hover:text-[var(--surface-eyebrow)]"
                      >
                        {course.name}
                      </button>
                    </td>
                    <td className="py-3 px-5 text-sm text-[var(--surface-body)]">
                      {course.duration}
                    </td>
                    <td className="py-3 px-5 font-heading font-bold text-base text-[var(--surface-eyebrow)]">
                      {formatFeeInr(course.feeInr)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <Link
                        to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[10px] bg-[#C6332F] hover:bg-[#B42A26] text-white text-xs font-semibold"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden grid grid-cols-1 gap-3">
            {sortedSummaryCourses.map((course) => (
              <div key={course.id} className="glass-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openCourseModal(course.id)}
                    className="text-left font-heading font-bold text-base text-[var(--surface-heading)] leading-snug"
                  >
                    {course.name}
                  </button>
                  <span className="font-heading font-extrabold text-base text-[var(--surface-eyebrow)] shrink-0">
                    {formatFeeInr(course.feeInr)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--surface-secondary)]">
                    {course.duration}
                  </span>
                  <Link
                    to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[10px] bg-[#C6332F] hover:bg-[#B42A26] text-white text-xs font-semibold"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-[var(--surface-secondary)]">
            {siteConfig.courses.feeNote}
          </p>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="pt-4 pb-6">
        <div className="site-container">
          <div
            data-surface="dark"
            className="surface-dark rounded-3xl p-8 sm:p-10 hero-gradient-bg border border-white/15 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                Not sure which course is right for you?
              </h2>
              <p className="text-base text-[#DCE6F7] leading-relaxed">
                Talk with our technical trainers for career guidance based on your engineering branch,
                qualification, and industry goals.
              </p>
            </div>
            <Link
              to="/enquiry"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 btn-primary-red text-base font-semibold"
            >
              <span>Get Free Course Guidance</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Course Details Modal / Bottom Sheet */}
      <CourseDetailsWindow
        course={activeCourse}
        onClose={closeCourseModal}
        onPrev={() => stepModalCourse(-1)}
        onNext={() => stepModalCourse(1)}
        currentIndex={activeCourseIndex}
        totalCount={modalList.length}
      />
    </div>
  );
};

export default CoursesPage;
