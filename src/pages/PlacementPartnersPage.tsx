import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowDown, ArrowRight, Building2, MapPin, RotateCcw, Search, SearchX, X } from 'lucide-react';
import { AiChipBadge } from '@/components/AiChipBadge';
import {
  PARTNER_GROUPS,
  PARTNER_SECTION_META,
  PARTNER_SECTION_TABS,
  PLACEMENT_PARTNERS,
  PLACEMENT_PARTNERS_INTRO,
  PartnerFilterSectionKey,
  PartnerGroupName,
  PlacementPartner,
  getPartnerMonogram,
  getPartnerPlaces,
  getPartnerSectionCounts,
  getPartnerSummaryStats,
  isValidPartnerSection,
} from '@/data/placementPartners';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, RevealBox, SplitTextReveal, useSmartInView } from '@/motion';

const INITIAL_BATCH_SIZE = 24;

type GroupFilterKey = 'All' | PartnerGroupName;

const StatCountUpChip: React.FC<{
  target: number;
  label: string;
  reducedMotion: boolean;
  suffix?: string;
}> = ({ target, label, reducedMotion, suffix = '+' }) => {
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
        {suffix}
      </span>
      <span className="text-xs sm:text-sm font-medium text-[#DCE6F7]">{label}</span>
    </div>
  );
};

const PartnerCard: React.FC<{
  partner: PlacementPartner;
  index: number;
  isDesktop: boolean;
  reducedMotion: boolean;
  isFilterPhase: boolean;
}> = ({ partner, index, isDesktop, reducedMotion, isFilterPhase }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useSmartInView(cardRef);
  const monogram = getPartnerMonogram(partner.name);

  const stagger = isDesktop ? 0.04 : 0.025;
  const hoverCardClasses = reducedMotion
    ? ''
    : 'md:[@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-[3px] md:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_32px_rgba(10,26,63,0.12)] md:[@media(hover:hover)_and_(pointer:fine)]:hover:border-[#0B5FB5]/30 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';

  const hoverRingClasses = reducedMotion
    ? ''
    : 'md:[@media(hover:hover)_and_(pointer:fine)]:group-hover:border-[#29B6FF] md:[@media(hover:hover)_and_(pointer:fine)]:group-hover:shadow-[0_0_0_3px_rgba(41,182,255,0.2)] transition-[border-color,box-shadow] duration-300';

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
      <article
        className={`group h-full flex flex-col justify-between rounded-[18px] border border-[#0B5FB5]/15 bg-white p-5 shadow-[0_8px_24px_rgba(10,26,63,0.06)] ${hoverCardClasses}`}
      >
        <div>
          {/* Top Row: Monogram Circle + Section Badges */}
          <div className="flex items-start justify-between gap-2.5 mb-3.5">
            <div
              aria-hidden="true"
              className={`w-11 h-11 rounded-full bg-gradient-to-br from-[#0B5FB5]/12 to-[#29B6FF]/18 border-2 border-[#0B5FB5]/25 text-[#0A1A3F] font-heading font-extrabold text-sm flex items-center justify-center shrink-0 ${hoverRingClasses}`}
            >
              {monogram}
            </div>

            <div className="flex flex-wrap justify-end gap-1.5">
              {partner.sections.map((sec) => (
                <span
                  key={sec}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                    sec === 'major'
                      ? 'bg-[#0B5FB5]/12 text-[#0B5FB5] border border-[#0B5FB5]/25'
                      : sec === 'mechanical'
                        ? 'bg-[#29B6FF]/15 text-[#0A1A3F] border border-[#29B6FF]/35'
                        : 'bg-[#D8403C]/10 text-[#A1201D] border border-[#D8403C]/25'
                  }`}
                >
                  {PARTNER_SECTION_META[sec].badgeLabel}
                </span>
              ))}
            </div>
          </div>

          {/* Company Name */}
          <h2 className="font-heading text-base font-bold text-[#0A1A3F] leading-snug line-clamp-2 min-h-[2.75em]">
            {partner.name}
          </h2>
        </div>

        {/* Footer: Place & Optional Industrial Group */}
        <div className="mt-4 pt-3 border-t border-[#0B5FB5]/10 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#334766] font-medium min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#D8403C] shrink-0" aria-hidden="true" />
            <span className="truncate">{partner.place}</span>
          </span>

          {partner.group && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F4F8FF] border border-[#0B5FB5]/20 text-[11px] font-semibold text-[#0B5FB5] whitespace-nowrap shrink-0">
              <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{partner.group}</span>
            </span>
          )}
        </div>
      </article>
    </m.div>
  );
};

function getPartnerSortName(name: string): string {
  return name.replace(/^m\/s\.?\s*/i, '').trim();
}

const PlacementPartnersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlace, setSelectedPlace] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<GroupFilterKey>('All');
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);
  const hasInteractedRef = useRef(false);

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();

  const sectionParam = searchParams.get('section');
  const activeSection: PartnerFilterSectionKey = isValidPartnerSection(sectionParam)
    ? sectionParam
    : 'all';

  const stats = getPartnerSummaryStats();
  const counts = getPartnerSectionCounts();
  const places = getPartnerPlaces();

  const filterKey = `${activeSection}|${selectedGroup}|${selectedPlace}|${searchQuery}`;

  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [filterKey]);

  const handleSelectSection = (section: PartnerFilterSectionKey) => {
    hasInteractedRef.current = true;
    const next = new URLSearchParams(searchParams);
    if (section === 'all') next.delete('section');
    else next.set('section', section);
    setSearchParams(next, { replace: false });
  };

  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLACEMENT_PARTNERS.filter((partner) => {
      if (activeSection !== 'all' && !partner.sections.includes(activeSection)) return false;
      if (selectedGroup !== 'All' && partner.group !== selectedGroup) return false;
      if (selectedPlace && partner.place !== selectedPlace) return false;
      if (q) {
        const text = `${partner.name} ${partner.place} ${partner.group || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    }).sort((a, b) =>
      getPartnerSortName(a.name).localeCompare(getPartnerSortName(b.name), undefined, {
        sensitivity: 'base',
      })
    );
  }, [activeSection, selectedGroup, selectedPlace, searchQuery]);

  const visiblePartners = filteredPartners.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredPartners.length - visiblePartners.length);
  const hasActiveFilters = Boolean(
    activeSection !== 'all' || selectedGroup !== 'All' || selectedPlace || searchQuery.trim()
  );

  const handleClearFilters = () => {
    hasInteractedRef.current = true;
    setSearchQuery('');
    setSelectedPlace('');
    setSelectedGroup('All');
    const next = new URLSearchParams(searchParams);
    next.delete('section');
    setSearchParams(next, { replace: true });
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
          <AiChipBadge label="Our Network" />

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-extrabold text-white">
              <SplitTextReveal text="Placement" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Partners"
                delay={0.12}
                immediate
                className="text-gradient"
              />
            </h1>
            <p className="text-base sm:text-[18px] text-[#DCE6F7] leading-relaxed max-w-[720px]">
              {PLACEMENT_PARTNERS_INTRO}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <StatCountUpChip
              target={stats.totalUnique}
              label="Total Unique Partners"
              reducedMotion={reducedMotion}
            />
            <StatCountUpChip
              target={stats.totalPlaces}
              label="Places"
              reducedMotion={reducedMotion}
            />
            <StatCountUpChip
              target={stats.totalSections}
              label="Sections"
              reducedMotion={reducedMotion}
            />
          </div>
        </div>
      </section>

      {/* Main Content Band */}
      <div data-surface="light" className="light-section-bg py-12 sm:py-16">
        <div className="site-container space-y-8">
          {/* Section Filter Tabs with Sliding Active Pill */}
          <div className="space-y-4">
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Placement Partner Sections"
            >
              {PARTNER_SECTION_TABS.map((secKey) => {
                const meta = PARTNER_SECTION_META[secKey];
                const isSelected = activeSection === secKey;
                const count = counts[secKey];

                return (
                  <button
                    key={secKey}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectSection(secKey)}
                    className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-[12px] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors press-feedback focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] ${
                      isSelected
                        ? 'text-white'
                        : 'bg-white border border-[#0B5FB5]/18 text-[#0A1A3F] hover:border-[#29B6FF]'
                    }`}
                  >
                    {isSelected && (
                      <m.span
                        layoutId={reducedMotion ? undefined : 'partner-section-active-pill'}
                        transition={{ duration: 0.25, ease: MOTION_EASE }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[12px] bg-[#0B5FB5] shadow-royal-glow"
                      />
                    )}
                    <span className="relative z-10">
                      {secKey === 'all' ? 'All' : meta.label}
                    </span>
                    <span
                      className={`relative z-10 px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isSelected
                          ? 'bg-[#061230]/45 text-white'
                          : 'bg-[#0B5FB5]/10 text-[#0B5FB5]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-sm font-medium text-[#334766]">
              <span className="font-bold text-[#0A1A3F]">
                {PARTNER_SECTION_META[activeSection].label}:
              </span>{' '}
              {PARTNER_SECTION_META[activeSection].subtitle}
            </p>
          </div>

          {/* Search, Place Dropdown & Industrial Group Filter Toolbar */}
          <section
            aria-label="Filter Placement Partners"
            className="rounded-[18px] border border-[#0B5FB5]/15 bg-white p-4 sm:p-5 space-y-4 shadow-[0_6px_20px_rgba(10,26,63,0.05)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Search Box */}
              <div className="relative sm:col-span-7">
                <label htmlFor="partner-search" className="sr-only">
                  Search partners by name or place
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B5FB5]"
                  aria-hidden="true"
                />
                <input
                  id="partner-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setSearchQuery(e.target.value);
                  }}
                  placeholder="Search company name or place..."
                  className={`${controlClass} pl-9 pr-8`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      hasInteractedRef.current = true;
                      setSearchQuery('');
                    }}
                    aria-label="Clear Search Query"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#475569] hover:text-[#0A1A3F]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Place Dropdown */}
              <div className="sm:col-span-5">
                <label htmlFor="partner-place-filter" className="sr-only">
                  Filter by place
                </label>
                <select
                  id="partner-place-filter"
                  value={selectedPlace}
                  onChange={(e) => {
                    hasInteractedRef.current = true;
                    setSelectedPlace(e.target.value);
                  }}
                  className={controlClass}
                >
                  <option value="">All Places</option>
                  {places.map((pl) => (
                    <option key={pl} value={pl}>
                      {pl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Industrial Group Chips Row + Count & Clear Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#0B5FB5]/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#475569] mr-1">
                  Group:
                </span>
                {(['All', ...PARTNER_GROUPS] as const).map((groupName) => {
                  const active = selectedGroup === groupName;
                  return (
                    <button
                      key={groupName}
                      type="button"
                      onClick={() => {
                        hasInteractedRef.current = true;
                        setSelectedGroup(groupName);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors press-feedback ${
                        active
                          ? 'bg-[#0B5FB5] text-white'
                          : 'bg-[#F4F8FF] border border-[#0B5FB5]/20 text-[#0A1A3F] hover:border-[#29B6FF]'
                      }`}
                    >
                      {groupName}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs sm:text-sm">
                <p className="text-[#334766]" aria-live="polite">
                  Showing{' '}
                  <span className="font-semibold text-[#0A1A3F]">{visiblePartners.length}</span> of{' '}
                  <span className="font-semibold text-[#0A1A3F]">{filteredPartners.length}</span>
                  {filteredPartners.length !== PLACEMENT_PARTNERS.length && (
                    <span className="text-[#475569]"> ({PLACEMENT_PARTNERS.length} Total)</span>
                  )}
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
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>
          </section>

          {/* Cards Grid with 250ms cross-fade on tab/filter change */}
          <AnimatePresence mode="wait">
            <m.div
              key={filterKey}
              initial={hasInteractedRef.current ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: MOTION_EASE }}
            >
              {visiblePartners.length === 0 ? (
                <div className="rounded-[18px] border border-[#0B5FB5]/15 bg-white p-10 text-center space-y-4 max-w-lg mx-auto">
                  <SearchX className="w-10 h-10 text-[#0B5FB5] mx-auto" aria-hidden="true" />
                  <div className="space-y-1.5">
                    <h2 className="font-heading text-lg font-bold text-[#0A1A3F]">
                      No Matching Partners Found
                    </h2>
                    <p className="text-sm text-[#334766]">
                      Try clearing the search term, place, or group filter to explore our partner
                      network.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold transition-colors press-feedback"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Clear Filters</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-[1440px]:grid-cols-4 gap-5 items-stretch">
                    {visiblePartners.map((partner, idx) => (
                      <PartnerCard
                        key={partner.id}
                        partner={partner}
                        index={idx}
                        isDesktop={isDesktop}
                        reducedMotion={reducedMotion}
                        isFilterPhase={hasInteractedRef.current}
                      />
                    ))}
                  </div>

                  {remainingCount > 0 && (
                    <div className="mt-8 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + INITIAL_BATCH_SIZE)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] border border-[#0B5FB5]/30 bg-white hover:bg-[#F4F8FF] text-sm font-semibold text-[#0B5FB5] transition-colors press-feedback"
                      >
                        <span>Show More</span>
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

          {/* Final CTA Banner */}
          <RevealBox>
            <section
              data-surface="dark"
              className="surface-dark rounded-3xl p-8 sm:p-10 hero-gradient-bg border border-white/15 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-2xl">
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                  Want to Partner with Creative Computers?
                </h2>
                <p className="text-base text-[#DCE6F7] leading-relaxed">
                  Connect with our team for on-site CNC / VMC training, CAD / CAM consultancy, or
                  engineering talent coordination.
                </p>
              </div>
              <Link
                to="/enquiry"
                className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 btn-primary-red text-base font-semibold press-feedback"
              >
                <span>Connect With Us</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </section>
          </RevealBox>
        </div>
      </div>
    </div>
  );
};

export default PlacementPartnersPage;
