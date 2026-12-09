import React, { useRef } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, Building2, Calendar, Images, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PastWorkshopEntry } from '@/data/pastWorkshops';
import { TiltCard } from '@/components/TiltCard';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER, useSmartInView } from '@/motion';

interface PastWorkshopsShowcaseProps {
  entries: PastWorkshopEntry[];
  theme?: 'dark' | 'light';
}

export const PastWorkshopsShowcase: React.FC<PastWorkshopsShowcaseProps> = ({
  entries,
  theme = 'dark',
}) => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const visible = useSmartInView(gridRef);
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const stagger = isDesktop ? MOTION_STAGGER.cards : MOTION_STAGGER.cardsMobile;

  const isLightSection = theme === 'light';
  const cardSurface = isLightSection ? 'light-card' : 'glass-card';
  const titleColor = isLightSection ? 'text-[#0A1A3F]' : 'text-white [.light_&]:text-[#0A1A3F]';
  const accentColor = isLightSection ? 'text-[#0B5FB5]' : 'text-[#29B6FF] [.light_&]:text-[#0B5FB5]';

  return (
    <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {entries.map((ws, idx) => {
        const totalPhotos = (ws.coverImage ? 1 : 0) + ws.images.length;
        const cropPct = ws.coverCropBottom ?? 0;
        const cropScale = cropPct > 0 ? 100 / (100 - cropPct) : 1;

        return (
          <m.div
            key={ws.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            transition={{
              duration: isDesktop ? MOTION_DURATION.reveal : MOTION_DURATION.micro,
              delay: reducedMotion ? 0 : idx * stagger,
              ease: MOTION_EASE,
            }}
            className="h-full"
          >
            <Link to={`/workshops/${ws.id}`} className="block h-full group">
              <TiltCard className={`h-full overflow-hidden flex flex-col justify-between ${cardSurface}`}>
                <div>
                  {/* Cover Image with face-safe object-position and optional bottom watermark crop */}
                  <div className="relative aspect-[3/2] overflow-hidden bg-[#061230]">
                    <img
                      src={ws.coverImage}
                      alt={ws.title}
                      loading="lazy"
                      style={
                        cropPct > 0
                          ? {
                              transform: `scale(${cropScale})`,
                              transformOrigin: '50% 0%',
                            }
                          : undefined
                      }
                      className={`w-full h-full object-cover object-[50%_22%] transition-transform duration-500 ${
                        cropPct === 0 ? 'group-hover:scale-105' : ''
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061230]/90 via-[#061230]/20 to-transparent" />

                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#061230]/85 text-[#29B6FF] border border-[#29B6FF]/40 backdrop-blur-sm">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{ws.date}</span>
                      </span>

                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0B5FB5]/90 text-white">
                        {ws.topic}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs text-white">
                      <span className="inline-flex items-center gap-1.5 font-medium truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#29B6FF] shrink-0" />
                        <span className="truncate">{ws.place}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#061230]/85 border border-white/15 font-semibold shrink-0">
                        <Images className="w-3.5 h-3.5 text-[#29B6FF]" />
                        <span>
                          {totalPhotos} {totalPhotos === 1 ? 'Photo' : 'Photos'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Cover Card Summary */}
                  <div className="p-6 space-y-2">
                    <p className={`text-xs font-semibold flex items-center gap-1.5 ${accentColor}`}>
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{ws.collegeOrOrganization}</span>
                    </p>
                    <h3 className={`font-heading text-lg sm:text-xl font-bold leading-snug ${titleColor}`}>
                      {ws.title}
                    </h3>
                  </div>
                </div>

                <div
                  className={`px-6 py-4 border-t flex items-center justify-between gap-3 ${
                    isLightSection
                      ? 'border-[#0B5FB5]/10'
                      : 'border-white/10 [.light_&]:border-[#0B5FB5]/15'
                  }`}
                >
                  <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${accentColor}`}>
                    <span>View Workshop Details</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                  </span>
                </div>
              </TiltCard>
            </Link>
          </m.div>
        );
      })}
    </div>
  );
};
