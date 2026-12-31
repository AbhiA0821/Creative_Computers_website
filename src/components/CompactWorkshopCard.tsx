import React, { useEffect, useRef, useState } from 'react';
import { m, useInView } from 'framer-motion';
import { ArrowRight, Building2, Calendar, Images, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PastWorkshopEntry } from '@/data/pastWorkshops';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

interface CompactWorkshopCardProps {
  workshop: PastWorkshopEntry;
  index: number;
  isDesktop: boolean;
  reducedMotion: boolean;
  isFilterPhase?: boolean;
}

export const CompactWorkshopCard: React.FC<CompactWorkshopCardProps> = ({
  workshop,
  index,
  isDesktop,
  reducedMotion,
  isFilterPhase = false,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.01 });
  const [mountVisible, setMountVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setMountVisible(true);
    }
  }, []);

  const visible = inView || mountVisible;

  const totalPhotos = (workshop.coverImage ? 1 : 0) + workshop.images.length;
  const cropPct = workshop.coverCropBottom ?? 0;
  const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;
  const staggerDelay = isDesktop ? 0.06 : 0.04;

  const initialState = isFilterPhase
    ? { opacity: 0 }
    : reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 16 };

  const animateState = isFilterPhase
    ? { opacity: 1, y: 0 }
    : visible
      ? { opacity: 1, y: 0 }
      : undefined;

  const cardTransition = isFilterPhase
    ? { duration: 0.3, ease: MOTION_EASE }
    : {
        duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
        delay: reducedMotion ? 0 : Math.min(index, 8) * staggerDelay,
        ease: MOTION_EASE,
      };

  const hoverCardClasses = reducedMotion
    ? ''
    : 'md:[@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 md:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_34px_rgba(10,26,63,0.12)] md:[@media(hover:hover)_and_(pointer:fine)]:hover:border-[#0B5FB5]/30 transition-[transform,box-shadow,border-color] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

  return (
    <m.div
      ref={cardRef}
      initial={initialState}
      animate={animateState}
      transition={cardTransition}
      className="h-full"
    >
      <Link
        to={`/workshops/${workshop.id}`}
        aria-label={`${workshop.title} — ${workshop.collegeOrOrganization}, ${workshop.place}${workshop.date.trim() ? ` (${workshop.date})` : ''}`}
        className="group block h-full rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F8FF]"
      >
        <article
          className={`h-full flex flex-col overflow-hidden rounded-[18px] border border-[#0B5FB5]/15 bg-white shadow-[0_8px_24px_rgba(10,26,63,0.07)] ${hoverCardClasses}`}
        >
          {/* Uniform Cover Image: 16:9 mobile, 16:10 capped at 200px desktop, identical object-fit & object-position */}
          <div className="relative w-full aspect-video sm:aspect-[16/10] sm:max-h-[200px] overflow-hidden bg-[#061230] shrink-0">
            {!loaded && (
              <div aria-hidden="true" className="absolute inset-0 shimmer-skeleton opacity-35" />
            )}

            <div
              className={`w-full h-full ${
                reducedMotion
                  ? ''
                  : 'transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]'
              }`}
            >
              <img
                src={workshop.coverImage}
                alt={`${workshop.title} — ${workshop.collegeOrOrganization}, ${workshop.place}`}
                loading={index < 3 ? 'eager' : 'lazy'}
                decoding="async"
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
                className={`w-full h-full object-cover object-[50%_10%] transition-[opacity,filter] duration-300 ${
                  loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'
                }`}
              />
            </div>

            {/* Navy bottom gradient overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061230]/85 via-[#061230]/15 to-transparent" />

            {/* Compact Corner Chips: Date (when available), Topic (top-right), Photo count (bottom-right) */}
            {Boolean(workshop.date.trim()) && (
              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#061230]/90 text-[#29B6FF] border border-[#29B6FF]/35">
                <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{workshop.date}</span>
              </span>
            )}

            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#0B5FB5]/90 text-white max-w-[130px] truncate">
              {workshop.topic}
            </span>

            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#061230]/85 border border-white/15 text-white">
              <Images className="w-3 h-3 text-[#29B6FF] shrink-0" aria-hidden="true" />
              <span>
                {totalPhotos} {totalPhotos === 1 ? 'Photo' : 'Photos'}
              </span>
            </span>
          </div>

          {/* Compact Card Content (16px padding, fixed 2-line title area, 1-line truncated college) */}
          <div className="p-4 space-y-1.5 flex-1 flex flex-col">
            <p className="text-xs font-semibold flex items-center gap-1.5 text-[#0B5FB5] min-w-0">
              <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{workshop.collegeOrOrganization}</span>
            </p>
            <h2 className="font-heading text-[15px] sm:text-base font-bold leading-[1.35] text-[#0A1A3F] line-clamp-2 min-h-[2.7em]">
              {workshop.title}
            </h2>
          </div>

          {/* Footer Row pinned cleanly to bottom with mt-auto */}
          <div className="mt-auto px-4 py-3 border-t border-[#0B5FB5]/12 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B5FB5] shrink-0">
              <span>View Details</span>
              <ArrowRight
                className={`w-3.5 h-3.5 ${
                  reducedMotion
                    ? ''
                    : 'transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:[@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1'
                }`}
                aria-hidden="true"
              />
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#334766] min-w-0">
              <MapPin
                className="w-3 h-3 text-[#0B5FB5] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{workshop.place}</span>
            </span>
          </div>
        </article>
      </Link>
    </m.div>
  );
};
