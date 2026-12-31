import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  GraduationCap,
  MapPin,
  RotateCcw,
  Search,
  SearchX,
  Users,
  X,
} from 'lucide-react';
import { AiChipBadge } from '@/components/AiChipBadge';
import { AlumniDetailModal } from '@/components/AlumniDetailModal';
import {
  ResolvedAlumnus,
  getAlumniStats,
  getVisibleAlumni,
} from '@/data/alumni';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import {
  MOTION_DURATION,
  MOTION_EASE,
  RevealBox,
  SplitTextReveal,
  useSmartInView,
} from '@/motion';

const StatCountUpChip: React.FC<{
  target: number;
  label: string;
  reducedMotion: boolean;
}> = ({ target, label, reducedMotion }) => {
  const [val, setVal] = useState<number>(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion) {
      setVal(target);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 650;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) rafId = requestAnimationFrame(step);
      else setVal(target);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, reducedMotion]);

  return (
    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white/10 border border-[#29B6FF]/35 text-sm shadow-sm">
      <span className="font-heading text-lg sm:text-xl font-extrabold text-gradient tabular-nums">
        {val}
      </span>
      <span className="text-xs sm:text-sm font-medium text-[#DCE6F7]">{label}</span>
    </div>
  );
};

const AlumnusCard: React.FC<{
  alumnus: ResolvedAlumnus;
  index: number;
  isDesktop: boolean;
  reducedMotion: boolean;
  isFilterPhase: boolean;
  onSelect: (item: ResolvedAlumnus) => void;
}> = ({ alumnus, index, isDesktop, reducedMotion, isFilterPhase, onSelect }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useSmartInView(cardRef);

  const stagger = isDesktop ? 0.04 : 0.02;
  const hoverCardClasses = reducedMotion
    ? ''
    : 'md:[@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-[3px] md:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_32px_rgba(10,26,63,0.12)] md:[@media(hover:hover)_and_(pointer:fine)]:hover:border-[#0B5FB5]/30 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';

  const hoverRingClasses = reducedMotion
    ? ''
    : 'md:[@media(hover:hover)_and_(pointer:fine)]:group-hover:border-[#29B6FF] md:[@media(hover:hover)_and_(pointer:fine)]:group-hover:shadow-[0_0_0_3px_rgba(41,182,255,0.2)] transition-[border-color,box-shadow] duration-300';

  const detailsLabelParts = [
    alumnus.name,
    alumnus.currentRole,
    alumnus.company,
    alumnus.course,
    typeof alumnus.batchYear === 'number' ? `Batch of ${alumnus.batchYear}` : '',
  ].filter(Boolean);

  return (
    <m.div
      ref={cardRef}
      layout={!reducedMotion}
      initial={
        isFilterPhase
          ? { opacity: 0 }
          : reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 14 }
      }
      animate={isFilterPhase ? { opacity: 1, y: 0 } : inView ? { opacity: 1, y: 0 } : undefined}
      transition={
        isFilterPhase
          ? { duration: 0.25, ease: MOTION_EASE }
          : {
              duration: MOTION_DURATION.micro,
              delay: reducedMotion ? 0 : Math.min(index, 12) * stagger,
              ease: MOTION_EASE,
            }
      }
      className="h-full"
    >
      <button
        type="button"
        onClick={() => onSelect(alumnus)}
        aria-label={`View details for ${detailsLabelParts.join(', ')}`}
        className={`group w-full h-full text-left flex flex-col overflow-hidden rounded-[18px] border border-[#0B5FB5]/15 bg-white shadow-[0_8px_24px_rgba(10,26,63,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F8FF] ${hoverCardClasses}`}
      >
        {/* Compact Workshop-Sized Media Band with centered 4:5 portrait frame */}
        <div className="relative w-full h-[210px] sm:h-[216px] overflow-hidden bg-gradient-to-br from-[#F4F8FF] to-[#E8F1FF] flex items-center justify-center p-2.5 shrink-0">
          {alumnus.resolvedPhotoSrc ? (
            <div className="h-full aspect-[4/5] rounded-[12px] overflow-hidden bg-white border border-[#0B5FB5]/12 shadow-sm">
              <img
                src={alumnus.resolvedPhotoSrc}
                alt={
                  [alumnus.name, alumnus.currentRole, alumnus.company, alumnus.place]
                    .filter(Boolean)
                    .join(' — ') || alumnus.name
                }
                loading={index < 4 ? 'eager' : 'lazy'}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>
          ) : (
            <div className="h-full aspect-[4/5] rounded-[12px] bg-white/80 border border-[#0B5FB5]/12 flex items-center justify-center">
              <div
                aria-hidden="true"
                className={`w-20 h-20 rounded-full bg-gradient-to-br from-[#0B5FB5]/15 to-[#29B6FF]/22 border-2 border-[#0B5FB5]/30 text-[#0A1A3F] font-heading font-extrabold text-2xl flex items-center justify-center ${hoverRingClasses}`}
              >
                {alumnus.initials}
              </div>
            </div>
          )}

          {typeof alumnus.batchYear === 'number' && (
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#061230]/90 text-[#29B6FF] border border-[#29B6FF]/35">
              <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Batch of {alumnus.batchYear}</span>
            </span>
          )}

          {alumnus.isDemo && (
            <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D8403C] text-white shadow-sm">
              Sample
            </span>
          )}

          {alumnus.course && (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#0B5FB5]/90 text-white max-w-[140px]">
              <GraduationCap className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{alumnus.course}</span>
            </span>
          )}
        </div>

        {/* Compact Card Content matching Workshop Card rhythm */}
        <div className="p-4 space-y-1.5 flex-1 flex flex-col w-full">
          <h2 className="font-heading text-[15px] sm:text-base font-bold leading-[1.35] text-[#0A1A3F] line-clamp-1">
            {alumnus.name}
          </h2>

          {alumnus.currentRole && (
            <p className="text-xs font-semibold flex items-center gap-1.5 text-[#0B5FB5] min-w-0">
              <Briefcase className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{alumnus.currentRole}</span>
            </p>
          )}

          {alumnus.company && (
            <p className="text-xs sm:text-sm flex items-center gap-1.5 text-[#334766] min-w-0">
              <Building2 className="w-3.5 h-3.5 text-[#475569] shrink-0" aria-hidden="true" />
              <span className="truncate">{alumnus.company}</span>
            </p>
          )}
        </div>

        {/* Footer Row pinned cleanly to bottom */}
        <div className="mt-auto w-full px-4 py-3 border-t border-[#0B5FB5]/12 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B5FB5] shrink-0">
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </span>
          {alumnus.place && (
            <span className="inline-flex items-center gap-1 text-xs text-[#334766] min-w-0">
              <MapPin className="w-3 h-3 text-[#D8403C] shrink-0" aria-hidden="true" />
              <span className="truncate">{alumnus.place}</span>
            </span>
          )}
        </div>
      </button>
    </m.div>
  );
};

const AlumniPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedAlumnus, setSelectedAlumnus] = useState<ResolvedAlumnus | null>(null);
  const hasInteractedRef = useRef(false);

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();

  const isDevDemo = import.meta.env.DEV && searchParams.get('demo') === '1';

  const allAlumni = useMemo(
    () => getVisibleAlumni({ demo: isDevDemo }),
    [isDevDemo]
  );

  const stats = useMemo(() => getAlumniStats(allAlumni), [allAlumni]);
  const hasEntries = allAlumni.length > 0;
  const hasCoursesFilter = stats.coursesList.length > 0;
  const hasYearsFilter = stats.batchYearsList.length > 0;

  const searchColSpanClass =
    hasCoursesFilter && hasYearsFilter
      ? 'sm:col-span-6'
      : hasCoursesFilter || hasYearsFilter
        ? 'sm:col-span-8'
        : 'sm:col-span-12';

  const filterKey = `${selectedCourse}|${selectedYear}|${searchQuery}`;

  const filteredAlumni = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allAlumni.filter((entry) => {
      if (selectedCourse && entry.course !== selectedCourse) return false;
      if (selectedYear && String(entry.batchYear) !== selectedYear) return false;
      if (q) {
        const searchable = `${entry.name} ${entry.currentRole || ''} ${entry.company || ''} ${entry.place || ''} ${entry.course || ''}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });
  }, [allAlumni, selectedCourse, selectedYear, searchQuery]);

  const hasActiveFilters = Boolean(selectedCourse || selectedYear || searchQuery.trim());

  const handleClearFilters = () => {
    hasInteractedRef.current = true;
    setSearchQuery('');
    setSelectedCourse('');
    setSelectedYear('');
  };

  const controlClass =
    'w-full h-10 px-3.5 rounded-[12px] border border-[#0B5FB5]/20 bg-[#F4F8FF] text-sm text-[#0A1A3F] placeholder:text-[#475569] focus:border-[#29B6FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]/40 transition-colors';

  return (
    <div>
      {/* Dark Navy Page Hero */}
      <section
        data-surface="dark"
        className="pt-28 pb-14 sm:pb-16 hero-gradient-bg surface-dark text-white border-b border-white/10"
      >
        <div className="site-container space-y-6">
          <AiChipBadge label="Our Community" />

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-extrabold text-white">
              <SplitTextReveal text="Our" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Alumni"
                delay={0.12}
                immediate
                className="text-gradient"
              />
            </h1>
            <p className="text-base sm:text-lg text-[#DCE6F7] leading-relaxed max-w-[65ch]">
              Meet the students who learned with Creative Computers.
            </p>
          </div>

          {hasEntries && (
            <div className="flex flex-wrap gap-3 pt-1">
              {stats.alumniCount > 0 && (
                <StatCountUpChip
                  target={stats.alumniCount}
                  label="Alumni"
                  reducedMotion={reducedMotion}
                />
              )}
              {stats.coursesCount > 0 && (
                <StatCountUpChip
                  target={stats.coursesCount}
                  label="Courses Represented"
                  reducedMotion={reducedMotion}
                />
              )}
              {stats.batchYearsCount > 0 && (
                <StatCountUpChip
                  target={stats.batchYearsCount}
                  label="Batch Years"
                  reducedMotion={reducedMotion}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Content Band */}
      <div data-surface="light" className="light-section-bg py-12 sm:py-16">
        <div className="site-container space-y-10">
          {!hasEntries ? (
            /* Empty State */
            <RevealBox>
              <section
                aria-label="Alumni Stories Coming Soon"
                className="rounded-[22px] border border-[#0B5FB5]/15 bg-white p-8 sm:p-12 text-center shadow-[0_10px_30px_rgba(10,26,63,0.06)] max-w-2xl mx-auto space-y-5"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#0B5FB5]/12 to-[#29B6FF]/20 border border-[#0B5FB5]/25 flex items-center justify-center mx-auto">
                  <Users className="w-7 h-7 text-[#0B5FB5]" aria-hidden="true" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-heading text-2xl font-bold text-[#0A1A3F]">
                    Our alumni stories are coming soon.
                  </h2>
                  <p className="text-sm sm:text-base text-[#334766] leading-relaxed max-w-md mx-auto">
                    We are curating verified profiles from students who have trained at Creative
                    Computers. Reach out to learn more about our programs and upcoming batches.
                  </p>
                </div>

                <div className="pt-1">
                  <Link
                    to="/enquiry"
                    className="inline-flex items-center gap-2 px-6 py-3 btn-primary-red text-sm sm:text-base font-semibold press-feedback"
                  >
                    <span>Send an Enquiry</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>
            </RevealBox>
          ) : (
            <div className="space-y-8">
              {isDevDemo && (
                <div
                  role="status"
                  className="rounded-[14px] border border-[#D8403C]/35 bg-[#D8403C]/10 px-4 py-3 text-xs sm:text-sm font-medium text-[#A1201D]"
                >
                  Development preview active (<code className="font-semibold">?demo=1</code>):
                  showing 6 sample cards for layout inspection. Sample entries are excluded from
                  production builds.
                </div>
              )}

              {/* Search, Course & Batch Year Controls */}
              <section
                aria-label="Filter Alumni"
                className="rounded-[18px] border border-[#0B5FB5]/15 bg-white p-4 sm:p-5 space-y-4 shadow-[0_6px_20px_rgba(10,26,63,0.05)]"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  {/* Search Box */}
                  <div className={`relative ${searchColSpanClass}`}>
                    <label htmlFor="alumni-search" className="sr-only">
                      Search alumni by name, role, company, place, or course
                    </label>
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B5FB5]"
                      aria-hidden="true"
                    />
                    <input
                      id="alumni-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        hasInteractedRef.current = true;
                        setSearchQuery(e.target.value);
                      }}
                      placeholder="Search by name, role, company, or place..."
                      className={`${controlClass} pl-9 pr-8`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          hasInteractedRef.current = true;
                          setSearchQuery('');
                        }}
                        aria-label="Clear search query"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#475569] hover:text-[#0A1A3F]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Course Dropdown */}
                  {hasCoursesFilter && (
                    <div className="sm:col-span-4">
                      <label htmlFor="alumni-course-filter" className="sr-only">
                        Filter by course
                      </label>
                      <select
                        id="alumni-course-filter"
                        value={selectedCourse}
                        onChange={(e) => {
                          hasInteractedRef.current = true;
                          setSelectedCourse(e.target.value);
                        }}
                        className={controlClass}
                      >
                        <option value="">All Courses</option>
                        {stats.coursesList.map((courseName) => (
                          <option key={courseName} value={courseName}>
                            {courseName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Batch Year Dropdown */}
                  {hasYearsFilter && (
                    <div className={hasCoursesFilter ? 'sm:col-span-2' : 'sm:col-span-4'}>
                      <label htmlFor="alumni-year-filter" className="sr-only">
                        Filter by batch year
                      </label>
                      <select
                        id="alumni-year-filter"
                        value={selectedYear}
                        onChange={(e) => {
                          hasInteractedRef.current = true;
                          setSelectedYear(e.target.value);
                        }}
                        className={controlClass}
                      >
                        <option value="">All Batches</option>
                        {stats.batchYearsList.map((year) => (
                          <option key={year} value={String(year)}>
                            Batch {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Count & Clear Filters Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#0B5FB5]/10 text-xs sm:text-sm">
                  <p className="text-[#334766]" aria-live="polite">
                    Showing{' '}
                    <span className="font-semibold text-[#0A1A3F]">{filteredAlumni.length}</span>{' '}
                    of <span className="font-semibold text-[#0A1A3F]">{allAlumni.length}</span>
                  </p>

                  <button
                    type="button"
                    onClick={handleClearFilters}
                    disabled={!hasActiveFilters}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors ${
                      hasActiveFilters
                        ? 'bg-[#F4F8FF] hover:bg-[#E8EDF5] text-[#0B5FB5] cursor-pointer'
                        : 'text-[#475569] opacity-65 cursor-not-allowed'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear filters</span>
                  </button>
                </div>
              </section>

              {/* Cards Grid with 250ms cross-fade on filter change */}
              <AnimatePresence mode="wait">
                <m.div
                  key={filterKey}
                  initial={hasInteractedRef.current ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: MOTION_EASE }}
                >
                  {filteredAlumni.length === 0 ? (
                    <div className="rounded-[18px] border border-[#0B5FB5]/15 bg-white p-10 text-center space-y-4 max-w-lg mx-auto">
                      <SearchX className="w-10 h-10 text-[#0B5FB5] mx-auto" aria-hidden="true" />
                      <div className="space-y-1.5">
                        <h2 className="font-heading text-lg font-bold text-[#0A1A3F]">
                          No Matching Alumni Found
                        </h2>
                        <p className="text-sm text-[#334766]">
                          Try clearing the search query, course, or batch year filter.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold transition-colors press-feedback"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Clear filters</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[1440px]:grid-cols-4 gap-5 lg:gap-6 items-stretch auto-rows-fr">
                      {filteredAlumni.map((alumnus, idx) => (
                        <AlumnusCard
                          key={alumnus.id}
                          alumnus={alumnus}
                          index={idx}
                          isDesktop={isDesktop}
                          reducedMotion={reducedMotion}
                          isFilterPhase={hasInteractedRef.current}
                          onSelect={setSelectedAlumnus}
                        />
                      ))}
                    </div>
                  )}
                </m.div>
              </AnimatePresence>
            </div>
          )}

          {/* Final Banner */}
          <RevealBox>
            <section
              data-surface="dark"
              className="surface-dark rounded-3xl p-8 sm:p-10 hero-gradient-bg border border-white/15 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-2xl">
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                  Join the next batch
                </h2>
                <p className="text-base text-[#DCE6F7] leading-relaxed">
                  Explore our industry-ready CAD, CAM, CAE, CNC/VMC/HMC, and AI smart
                  manufacturing programs or enquire for upcoming batch timings.
                </p>
              </div>
              <div className="shrink-0 flex flex-wrap items-center gap-3">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-5 py-3 btn-secondary-cyan text-sm sm:text-base font-semibold press-feedback"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/enquiry"
                  className="inline-flex items-center gap-2 px-6 py-3 btn-primary-red text-sm sm:text-base font-semibold press-feedback"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </RevealBox>
        </div>
      </div>

      {/* Details Window Modal */}
      <AlumniDetailModal
        alumnus={selectedAlumnus}
        onClose={() => setSelectedAlumnus(null)}
      />
    </div>
  );
};

export default AlumniPage;
