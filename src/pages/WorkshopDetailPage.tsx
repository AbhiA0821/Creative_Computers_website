import React, { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { m } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Images,
  MapPin,
  Maximize2,
  Users,
} from 'lucide-react';
import { PAST_WORKSHOPS, getWorkshopById } from '@/data/pastWorkshops';
import { getImageCaption } from '@/data/galleryCaptions';
import { AiChipBadge } from '@/components/AiChipBadge';
import { PhotoLightbox, LightboxPhoto } from '@/components/PhotoLightbox';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  RevealBox,
  SplitTextReveal,
  useSmartInView,
} from '@/motion';

const WorkshopPhotoTile: React.FC<{
  photo: LightboxPhoto;
  isTouch: boolean;
  onOpen: () => void;
}> = ({ photo, isTouch, onOpen }) => {
  const [loaded, setLoaded] = useState(false);
  const cropPct = photo.cropBottom ?? 0;
  const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;

  return (
    <figure
      onClick={onOpen}
      className="group relative cursor-pointer glass-card card-gradient-orbit overflow-hidden press-feedback"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-[#061230]">
        {!loaded && (
          <div aria-hidden="true" className="absolute inset-0 shimmer-skeleton opacity-35" />
        )}

        <img
          src={photo.src}
          alt={photo.alt}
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
          className={`w-full h-full object-cover object-[50%_22%] transition-all duration-500 ${
            loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'
          } ${cropPct === 0 ? 'group-hover:scale-105' : ''}`}
        />

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-3 right-3 p-2 rounded-lg bg-[#061230]/85 border border-[#29B6FF]/40 text-[#29B6FF] transition-opacity duration-300 ${
            isTouch ? 'opacity-90' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <Maximize2 className="w-4 h-4" />
        </span>
      </div>

      {/* 2-line caption always visible below photo in workshop detail grid */}
      <figcaption className="p-4 space-y-1">
        <h3 className="font-heading text-sm font-bold text-white [.light_&]:text-[#0A1A3F] line-clamp-1">
          {photo.title}
        </h3>
        <p className="text-xs text-[#DCE6F7] [.light_&]:text-[#334766] whitespace-pre-line line-clamp-2 leading-relaxed">
          {photo.caption}
        </p>
      </figcaption>
    </figure>
  );
};

const WorkshopDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const workshop = getWorkshopById(id);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const photosRef = useRef<HTMLDivElement | null>(null);
  const photosVisible = useSmartInView(photosRef);
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  if (!workshop) {
    return (
      <div className="pt-28 pb-20">
        <div className="max-w-container mx-auto px-4 sm:px-6">
          <div className="glass-card p-10 text-center max-w-xl mx-auto space-y-4">
            <h1 className="font-heading text-2xl font-bold text-white [.light_&]:text-[#0A1A3F]">
              Workshop Not Found
            </h1>
            <p className="text-sm text-[#DCE6F7] [.light_&]:text-[#334766]">
              The requested workshop page could not be found.
            </p>
            <Link
              to="/workshops"
              className="inline-flex items-center gap-2 px-5 py-2.5 btn-primary-red text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Workshops Conducted</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentIdx = PAST_WORKSHOPS.findIndex((w) => w.id === workshop.id);
  const prevWorkshop =
    PAST_WORKSHOPS.length > 1
      ? PAST_WORKSHOPS[(currentIdx - 1 + PAST_WORKSHOPS.length) % PAST_WORKSHOPS.length]
      : null;
  const nextWorkshop =
    PAST_WORKSHOPS.length > 1
      ? PAST_WORKSHOPS[(currentIdx + 1) % PAST_WORKSHOPS.length]
      : null;

  const coverMeta = workshop.coverImage
    ? getImageCaption(workshop.coverImage, workshop.title)
    : undefined;

  const allPhotos: LightboxPhoto[] = [
    ...(workshop.coverImage
      ? [
          {
            id: `${workshop.id}-cover`,
            src: workshop.coverImage,
            alt: coverMeta?.alt || workshop.title,
            title: coverMeta?.title || workshop.title,
            caption: coverMeta?.caption || workshop.description,
            categoryLabel: workshop.topic,
            cropBottom: workshop.coverCropBottom,
          },
        ]
      : []),
    ...workshop.images.map((img, i) => ({
      id: `${workshop.id}-photo-${i}`,
      src: img.src,
      alt: img.alt,
      title: img.title,
      caption: img.caption || workshop.title,
      categoryLabel: workshop.topic,
      cropBottom: img.cropBottom,
    })),
  ];

  const coverCropPct = workshop.coverCropBottom ?? 0;
  const coverCropScale = coverCropPct > 0 ? 100 / (100 - coverCropPct) : 1;

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-container mx-auto px-4 sm:px-6 space-y-12">
        {/* Back Breadcrumb */}
        <div>
          <Link
            to="/workshops"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5] hover:underline press-feedback"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Workshops Conducted</span>
          </Link>
        </div>

        {/* Hero Header + Cover Photo */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <AiChipBadge label={workshop.topic} />
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 text-xs font-semibold text-[#DCE6F7] [.light_&]:text-[#0A1A3F]">
                <Calendar className="w-3.5 h-3.5 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
                <span>{workshop.date}</span>
              </span>
            </div>

            <h1 className="font-heading font-extrabold text-white [.light_&]:text-[#0A1A3F]">
              <SplitTextReveal
                text={workshop.title}
                delay={0.04}
                wordStagger={0.03}
                duration={0.45}
                immediate
              />
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-[#DCE6F7] [.light_&]:text-[#334766]">
              <span className="inline-flex items-center gap-2 font-semibold text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                <Building2 className="w-4 h-4 shrink-0" />
                <span>{workshop.collegeOrOrganization}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D8403C] shrink-0" />
                <span>{workshop.place}</span>
              </span>
              {typeof workshop.participants === 'number' && (
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
                  <span>{workshop.participants} Participants</span>
                </span>
              )}
            </div>

            <RevealBox delay={0.12}>
              <p className="text-base text-[#DCE6F7] [.light_&]:text-[#334766] leading-relaxed">
                {workshop.description}
              </p>
            </RevealBox>

            {workshop.highlights && workshop.highlights.length > 0 && (
              <RevealBox delay={0.18}>
                <div className="p-5 rounded-2xl glass-card space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                    Session Highlights
                  </p>
                  <ul className="space-y-2">
                    {workshop.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2.5 text-sm text-[#DCE6F7] [.light_&]:text-[#334766]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#29B6FF] [.light_&]:text-[#0B5FB5] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealBox>
            )}
          </div>

          <div className="lg:col-span-6">
            <m.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
              onClick={() => allPhotos.length > 0 && setLightboxIndex(0)}
              className="group relative rounded-[20px] overflow-hidden border border-white/15 [.light_&]:border-[#0B5FB5]/20 shadow-2xl cursor-pointer aspect-[3/2] bg-[#061230]"
            >
              <img
                src={workshop.coverImage}
                alt={coverMeta?.alt || workshop.title}
                style={
                  coverCropPct > 0
                    ? {
                        transform: `scale(${coverCropScale})`,
                        transformOrigin: '50% 0%',
                      }
                    : undefined
                }
                className={`w-full h-full object-cover object-[50%_22%] transition-transform duration-500 ${
                  coverCropPct === 0 ? 'group-hover:scale-105' : ''
                }`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061230]/80 via-transparent to-transparent flex items-end justify-between p-4">
                <span className="text-xs font-semibold text-white">Click to inspect full photo</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#061230]/85 border border-white/15 text-xs font-semibold text-[#29B6FF]">
                  <Images className="w-3.5 h-3.5" />
                  <span>
                    {allPhotos.length} {allPhotos.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                </span>
              </div>
            </m.div>
          </div>
        </section>

        {/* Workshop Photos Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-white [.light_&]:text-[#0A1A3F]">
              Workshop <span className="gradient-text-cyan">Photos</span> ({allPhotos.length})
            </h2>
          </div>

          <div ref={photosRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {allPhotos.map((photo, idx) => (
              <m.div
                key={photo.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={photosVisible ? { opacity: 1, y: 0 } : undefined}
                transition={{
                  duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
                  delay: reducedMotion ? 0 : idx * stagger,
                  ease: MOTION_EASE,
                }}
              >
                <WorkshopPhotoTile
                  photo={photo}
                  isTouch={isTouch}
                  onOpen={() => setLightboxIndex(idx)}
                />
              </m.div>
            ))}
          </div>
        </section>

        {/* Previous / Next Workshop Navigation */}
        {PAST_WORKSHOPS.length > 1 && prevWorkshop && nextWorkshop && (
          <nav
            aria-label="Workshop navigation"
            className="pt-8 border-t border-white/15 [.light_&]:border-[#0B5FB5]/15 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <Link
              to={`/workshops/${prevWorkshop.id}`}
              className="glass-card card-gradient-orbit p-5 flex items-center gap-4 group press-feedback"
            >
              <div className="p-2.5 rounded-xl bg-white/10 [.light_&]:bg-[#F4F8FF] text-[#29B6FF] [.light_&]:text-[#0B5FB5] shrink-0">
                <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B8C4DB] [.light_&]:text-[#334766]">
                  Previous Workshop
                </span>
                <p className="font-heading text-sm sm:text-base font-bold text-white [.light_&]:text-[#0A1A3F] truncate">
                  {prevWorkshop.title}
                </p>
              </div>
            </Link>

            <Link
              to={`/workshops/${nextWorkshop.id}`}
              className="glass-card card-gradient-orbit p-5 flex items-center justify-between gap-4 text-right group press-feedback"
            >
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B8C4DB] [.light_&]:text-[#334766]">
                  Next Workshop
                </span>
                <p className="font-heading text-sm sm:text-base font-bold text-white [.light_&]:text-[#0A1A3F] truncate">
                  {nextWorkshop.title}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/10 [.light_&]:bg-[#F4F8FF] text-[#29B6FF] [.light_&]:text-[#0B5FB5] shrink-0">
                <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          </nav>
        )}
      </div>

      {/* Shared Portal Photo Viewer scoped strictly to this workshop's photos */}
      <PhotoLightbox
        photos={allPhotos}
        activeIndex={lightboxIndex}
        onIndexChange={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
};

export default WorkshopDetailPage;
