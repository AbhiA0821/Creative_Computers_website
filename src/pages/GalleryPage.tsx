import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { Award, FolderOpen, Maximize2 } from 'lucide-react';
import {
  GALLERY_ITEMS,
  GalleryTabKey,
  getGalleryTabs,
  isValidGallerySection,
} from '@/data/gallery';
import { AiChipBadge } from '@/components/AiChipBadge';
import { PhotoLightbox } from '@/components/PhotoLightbox';
import { useIsTouchDevice } from '@/hooks/useReducedMotion';
import { MOTION_EASE, SplitTextReveal } from '@/motion';

const GalleryTile: React.FC<{
  item: (typeof GALLERY_ITEMS)[number];
  isTouch: boolean;
  onOpen: () => void;
}> = ({ item, isTouch, onOpen }) => {
  const [loaded, setLoaded] = useState(false);
  const cropPct = item.cropBottom ?? 0;
  const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;
  const isAward = item.section === 'awards';

  return (
    <figure
      onClick={onOpen}
      className="break-inside-avoid group relative cursor-pointer glass-card card-gradient-orbit overflow-hidden press-feedback"
    >
      <div className={`relative overflow-hidden ${isAward ? 'bg-[#F4F8FF] p-3' : 'bg-[#061230]'}`}>
        {/* Blur-up placeholder while loading */}
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 shimmer-skeleton opacity-35"
          />
        )}

        <img
          src={item.src}
          alt={item.alt}
          loading="lazy"
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0 && !loaded) {
              setLoaded(true);
            }
          }}
          onLoad={() => setLoaded(true)}
          style={
            cropPct > 0
              ? {
                  transform: `scale(${cropScale})`,
                  transformOrigin: '50% 0%',
                }
              : undefined
          }
          className={`w-full h-auto transition-all duration-500 ${
            isAward
              ? 'object-contain rounded-lg max-h-[380px] mx-auto'
              : 'object-cover object-[50%_22%]'
          } ${loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'} ${
            cropPct === 0 ? 'group-hover:scale-105' : ''
          }`}
        />

        {/* Top Category Badge & Zoom Icon */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex justify-between items-center z-10">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#0B5FB5]/90 text-white shadow">
            {item.categoryLabel}
          </span>
          <span className="p-2 rounded-lg bg-[#061230]/85 border border-[#29B6FF]/40 text-[#29B6FF] opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
            <Maximize2 className="w-4 h-4" />
          </span>
        </div>

        {/* 2-Line Caption Overlay: always visible on touch, slides up on hover on desktop */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061230]/95 via-[#061230]/80 to-transparent p-4 pt-10 transition-all duration-300 ${
            isTouch
              ? 'opacity-100 translate-y-0'
              : 'opacity-100 translate-y-0 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0'
          }`}
        >
          <h3 className="font-heading text-sm font-bold text-white line-clamp-1">{item.title}</h3>
          <p className="text-xs text-[#DCE6F7] mt-1 whitespace-pre-line line-clamp-2 leading-snug">
            {item.caption}
          </p>
        </div>
      </div>
    </figure>
  );
};

const AwardTile: React.FC<{
  item: (typeof GALLERY_ITEMS)[number];
  onOpen: () => void;
}> = ({ item, onOpen }) => {
  const [loaded, setLoaded] = useState(false);
  const cropPct = item.cropBottom ?? 0;
  const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;

  return (
    <figure
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`Open ${item.title} in zoomable viewer`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className="group h-full flex flex-col cursor-pointer light-card card-gradient-orbit overflow-hidden press-feedback focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF]"
    >
      {/* Top Accent Line */}
      <div className="h-1 w-full bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />

      {/* Full Uncropped Certificate Frame */}
      <div className="relative aspect-[4/3] w-full bg-[#F4F8FF] p-3 sm:p-4 flex items-center justify-center overflow-hidden border-b border-[#0B5FB5]/10">
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 shimmer-skeleton opacity-35"
          />
        )}

        <img
          src={item.src}
          alt={item.alt}
          loading="lazy"
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0 && !loaded) {
              setLoaded(true);
            }
          }}
          onLoad={() => setLoaded(true)}
          style={
            cropPct > 0
              ? {
                  transform: `scale(${cropScale})`,
                  transformOrigin: '50% 0%',
                }
              : undefined
          }
          className={`w-full h-full object-contain transition-all duration-500 ${
            loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'
          } ${cropPct === 0 ? 'md:group-hover:scale-[1.03]' : ''}`}
        />

        <div className="pointer-events-none absolute top-3 left-3 right-3 flex justify-between items-center z-10">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#0B5FB5]/90 text-white shadow">
            <Award className="w-3 h-3" aria-hidden="true" />
            <span>{item.categoryLabel}</span>
          </span>
          <span className="p-2 rounded-lg bg-[#061230]/85 border border-[#29B6FF]/40 text-[#29B6FF] opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
            <Maximize2 className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Caption Area Below Image */}
      <figcaption className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-white">
        <div>
          <h3 className="font-heading text-sm sm:text-base font-bold text-[#0A1A3F] leading-snug">
            {item.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#334766] mt-2 whitespace-pre-line leading-relaxed">
            {item.caption}
          </p>
        </div>
      </figcaption>
    </figure>
  );
};

const GalleryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const isTouch = useIsTouchDevice();

  const sectionParam = searchParams.get('section');
  const activeTab: GalleryTabKey = isValidGallerySection(sectionParam) ? sectionParam : 'all';

  const tabs = getGalleryTabs();
  const items =
    activeTab === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.section === activeTab);

  const handleSelectTab = (tabKey: GalleryTabKey) => {
    setLightboxIndex(null);
    if (tabKey === 'all') {
      const next = new URLSearchParams(searchParams);
      next.delete('section');
      setSearchParams(next, { replace: false });
    } else {
      setSearchParams({ section: tabKey }, { replace: false });
    }
  };

  return (
    <div className="pt-28 pb-20">
      <div className="site-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <AiChipBadge label="Institute Photo Archive" />
            <h1 className="font-heading font-extrabold text-[#0A1A3F]">
              <SplitTextReveal text="Institute & Lab" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Gallery"
                delay={0.14}
                immediate
                className="text-gradient"
              />
            </h1>
            <p className="text-base text-[#334766] max-w-[65ch]">
              Browse real moments from industrial visits, hands-on practical batches, institute
              events, and certifications. Click any photo to open the viewer.
            </p>
          </div>

          {/* Filter Tabs: All | Visit | Practicals | Company | Awards */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Gallery sections">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTab(tab.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[12px] text-xs sm:text-sm font-semibold transition-all press-feedback ${
                    isSelected
                      ? 'bg-[#0B5FB5] text-white shadow-royal-glow'
                      : 'bg-white border border-[#0B5FB5]/18 text-[#0A1A3F] hover:border-[#29B6FF]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isSelected
                        ? 'bg-[#061230]/45 text-white'
                        : 'bg-[#0B5FB5]/10 text-[#0B5FB5]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Short cross-fade between folder tabs */}
        <AnimatePresence mode="wait">
          <m.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
          >
            {items.length === 0 ? (
              <div className="light-card p-12 text-center space-y-3 max-w-lg mx-auto">
                <FolderOpen className="w-10 h-10 text-[#0B5FB5] mx-auto" />
                <h2 className="font-heading text-lg font-bold text-[#0A1A3F]">
                  No Photos in This Folder Yet
                </h2>
                <p className="text-sm text-[#334766]">
                  Drop images into{' '}
                  <code className="text-[#0B5FB5]">
                    /public/assets/gallery/{activeTab === 'awards' ? 'certifications' : activeTab}/
                  </code>{' '}
                  to display them here automatically.
                </p>
              </div>
            ) : activeTab === 'awards' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {items.map((item, idx) => (
                  <AwardTile
                    key={item.id}
                    item={item}
                    onOpen={() => setLightboxIndex(idx)}
                  />
                ))}
              </div>
            ) : (
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                {items.map((item, idx) => (
                  <GalleryTile
                    key={item.id}
                    item={item}
                    isTouch={isTouch}
                    onOpen={() => setLightboxIndex(idx)}
                  />
                ))}
              </div>
            )}
          </m.div>
        </AnimatePresence>
      </div>

      {/* Shared Portal Photo Viewer navigating strictly within the active tab */}
      <PhotoLightbox
        photos={items}
        activeIndex={lightboxIndex}
        onIndexChange={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
};

export default GalleryPage;
