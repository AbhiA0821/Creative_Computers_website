import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowDown, RotateCcw, Search, SearchX, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  PAST_WORKSHOPS,
  extractWorkshopYear,
  getWorkshopFilterOptions,
  getWorkshopsSummaryCounts,
} from '@/data/pastWorkshops';
import { AiChipBadge } from '@/components/AiChipBadge';
import { CompactWorkshopCard } from '@/components/CompactWorkshopCard';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_EASE, SplitTextReveal } from '@/motion';

type SortOption = 'newest' | 'oldest' | 'az';

const PAGE_SIZE = 9;

function parseSortParam(value: string | null): SortOption {
  if (value === 'oldest' || value === 'az') return value;
  return 'newest';
}

const WorkshopsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();

  const { workshopCount, collegeCount } = getWorkshopsSummaryCounts();
  const { years, topics } = useMemo(() => getWorkshopFilterOptions(PAST_WORKSHOPS), []);

  const query = searchParams.get('q') ?? '';
  const selectedYear = searchParams.get('year') ?? '';
  const selectedTopic = searchParams.get('topic') ?? '';
  const sortBy = parseSortParam(searchParams.get('sort'));

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const hasInteractedWithFiltersRef = useRef(false);

  useEffect(() => {
    if (searchParams.get('tab') === 'past') {
      navigate('/workshops', { replace: true });
    }
  }, [searchParams, navigate]);

  const filterKey = `${query}|${selectedYear}|${selectedTopic}|${sortBy}`;

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filterKey]);

  const updateParams = (updates: {
    q?: string;
    year?: string;
    topic?: string;
    sort?: SortOption;
  }) => {
    hasInteractedWithFiltersRef.current = true;
    const next = new URLSearchParams(searchParams);
    next.delete('tab');

    const nextQ = updates.q !== undefined ? updates.q : query;
    const nextYear = updates.year !== undefined ? updates.year : selectedYear;
    const nextTopic = updates.topic !== undefined ? updates.topic : selectedTopic;
    const nextSort = updates.sort !== undefined ? updates.sort : sortBy;

    if (nextQ.trim()) next.set('q', nextQ);
    else next.delete('q');

    if (nextYear) next.set('year', nextYear);
    else next.delete('year');

    if (nextTopic) next.set('topic', nextTopic);
    else next.delete('topic');

    if (nextSort !== 'newest') next.set('sort', nextSort);
    else next.delete('sort');

    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    hasInteractedWithFiltersRef.current = true;
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const filteredWorkshops = useMemo(() => {
    const qLower = query.trim().toLowerCase();

    const matched = PAST_WORKSHOPS.filter((ws) => {
      if (selectedYear && String(extractWorkshopYear(ws.date)) !== selectedYear) {
        return false;
      }
      if (selectedTopic && ws.topic.trim() !== selectedTopic) {
        return false;
      }
      if (qLower) {
        const haystack =
          `${ws.collegeOrOrganization} ${ws.place} ${ws.topic} ${ws.title}`.toLowerCase();
        if (!haystack.includes(qLower)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...matched];
    if (sortBy === 'oldest') {
      sorted.sort(
        (a, b) => (extractWorkshopYear(a.date) || 9999) - (extractWorkshopYear(b.date) || 9999)
      );
    } else if (sortBy === 'az') {
      sorted.sort((a, b) => a.collegeOrOrganization.localeCompare(b.collegeOrOrganization));
    } else {
      sorted.sort((a, b) => extractWorkshopYear(b.date) - extractWorkshopYear(a.date));
    }

    return sorted;
  }, [query, selectedYear, selectedTopic, sortBy]);

  const visibleWorkshops = useMemo(
    () => filteredWorkshops.slice(0, visibleCount),
    [filteredWorkshops, visibleCount]
  );

  const hasActiveFilters = Boolean(
    query.trim() || selectedYear || selectedTopic || sortBy !== 'newest'
  );
  const remainingCount = Math.max(0, filteredWorkshops.length - visibleWorkshops.length);

  const controlClassName =
    'w-full rounded-[10px] border border-[#0B5FB5]/20 bg-[#F4F8FF] text-sm text-[#0A1A3F] placeholder:text-[#475569]/75 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] transition-colors';

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#F4F8FF]">
      <div className="site-container">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div className="space-y-3">
            <AiChipBadge label={`${workshopCount} Workshops • ${collegeCount} Colleges`} />
            <h1 className="font-heading font-extrabold text-[#0A1A3F]">
              <SplitTextReveal text="Workshops" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Conducted"
                delay={0.14}
                immediate
                className="text-gradient"
              />
            </h1>
            <p className="text-base text-[#334766] max-w-[65ch]">
              Hands-on workshops conducted by Creative Computers at colleges and institutions.
            </p>
          </div>
        </div>

        {/* Compact Filter & Sort Toolbar */}
        <section
          aria-label="Filter and sort workshops"
          className="rounded-[16px] border border-[#0B5FB5]/15 bg-white p-3.5 sm:p-4 mb-6 shadow-[0_6px_20px_rgba(10,26,63,0.05)]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            {/* Search Box */}
            <div className="relative sm:col-span-2 lg:col-span-5">
              <label htmlFor="workshop-search" className="sr-only">
                Search workshops by college, place, or topic
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B5FB5]"
                aria-hidden="true"
              />
              <input
                id="workshop-search"
                type="search"
                value={query}
                onChange={(e) => updateParams({ q: e.target.value })}
                placeholder="Search college, place, or topic..."
                className={`${controlClassName} pl-9 pr-8`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateParams({ q: '' })}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#475569] hover:text-[#0A1A3F]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Year Dropdown */}
            <div className="lg:col-span-2">
              <label htmlFor="workshop-year-filter" className="sr-only">
                Filter by year
              </label>
              <select
                id="workshop-year-filter"
                value={selectedYear}
                onChange={(e) => updateParams({ year: e.target.value })}
                className={controlClassName}
              >
                <option value="">All Years</option>
                {years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Dropdown */}
            <div className="lg:col-span-3">
              <label htmlFor="workshop-topic-filter" className="sr-only">
                Filter by topic
              </label>
              <select
                id="workshop-topic-filter"
                value={selectedTopic}
                onChange={(e) => updateParams({ topic: e.target.value })}
                className={controlClassName}
              >
                <option value="">All Topics</option>
                {topics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="sm:col-span-2 lg:col-span-2">
              <label htmlFor="workshop-sort" className="sr-only">
                Sort workshops
              </label>
              <select
                id="workshop-sort"
                value={sortBy}
                onChange={(e) => updateParams({ sort: parseSortParam(e.target.value) })}
                className={controlClassName}
              >
                <option value="newest">Sort: Newest</option>
                <option value="oldest">Sort: Oldest</option>
                <option value="az">Sort: A to Z</option>
              </select>
            </div>
          </div>

          {/* Count & Clear Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-[#0B5FB5]/10 text-xs sm:text-sm">
            <p className="text-[#334766]" aria-live="polite">
              Showing <span className="font-semibold text-[#0A1A3F]">{visibleWorkshops.length}</span>{' '}
              of <span className="font-semibold text-[#0A1A3F]">{PAST_WORKSHOPS.length}</span>{' '}
              workshops
              {filteredWorkshops.length > visibleWorkshops.length && hasActiveFilters && (
                <span className="text-[#475569]"> ({filteredWorkshops.length} matching)</span>
              )}
            </p>

            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors ${
                hasActiveFilters
                  ? 'bg-[#F4F8FF] hover:bg-[#E8EDF5] text-[#0B5FB5] cursor-pointer'
                  : 'text-[#475569] opacity-75 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          </div>
        </section>

        {/* Workshop Cards Grid with calm 0.3s filter transition */}
        <AnimatePresence mode="wait">
          <m.div
            key={filterKey}
            initial={hasInteractedWithFiltersRef.current ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: MOTION_EASE }}
          >
            {visibleWorkshops.length === 0 ? (
              <div className="rounded-[18px] border border-[#0B5FB5]/15 bg-white p-10 text-center space-y-4 max-w-lg mx-auto">
                <SearchX className="w-10 h-10 text-[#0B5FB5] mx-auto" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h2 className="font-heading text-lg font-bold text-[#0A1A3F]">
                    No matching workshops found
                  </h2>
                  <p className="text-sm text-[#334766]">
                    Try adjusting your search term, year, or topic filter to see available
                    workshops.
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
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 items-stretch auto-rows-fr gap-5 lg:gap-6">
                  {visibleWorkshops.map((ws, idx) => (
                    <CompactWorkshopCard
                      key={ws.id}
                      workshop={ws}
                      index={idx}
                      isDesktop={isDesktop}
                      reducedMotion={reducedMotion}
                      isFilterPhase={hasInteractedWithFiltersRef.current}
                    />
                  ))}
                </div>

                {remainingCount > 0 && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] border border-[#0B5FB5]/30 bg-white hover:bg-[#F4F8FF] text-sm font-semibold text-[#0B5FB5] transition-colors press-feedback"
                    >
                      <span>Load more workshops</span>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-[#0B5FB5]/10 text-[#0B5FB5]">
                        {remainingCount}
                      </span>
                      <ArrowDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WorkshopsPage;
