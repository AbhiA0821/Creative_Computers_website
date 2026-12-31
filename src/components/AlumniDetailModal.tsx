import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'framer-motion';
import { Briefcase, Building2, Calendar, ExternalLink, GraduationCap, MapPin, Quote, X } from 'lucide-react';
import type { ResolvedAlumnus } from '@/data/alumni';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

interface AlumniDetailModalProps {
  alumnus: ResolvedAlumnus | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getSafeExternalUrl(url: string | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Portal modal for viewing alumnus details.
 * Locks body scroll, traps focus, closes on Close (X), ESC, backdrop click,
 * and browser Back button (popstate), and opens with fade + 0.98 -> 1 scale.
 */
export const AlumniDetailModal: React.FC<AlumniDetailModalProps> = ({ alumnus, onClose }) => {
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(alumnus);

  const handleClose = useCallback(() => {
    onCloseRef.current();
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      if (window.history.state?.__ccAlumniModal) {
        window.history.back();
      }
    }
  }, []);

  // Scroll lock + browser Back button integration + focus restoration
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!pushedHistoryRef.current && !window.history.state?.__ccAlumniModal) {
      pushedHistoryRef.current = true;
      window.history.pushState(
        { ...(window.history.state || {}), __ccAlumniModal: true },
        '',
        window.location.href
      );
    }

    const onPopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', onPopState);

    // Move focus into modal on open
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('popstate', onPopState);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen && pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
    }
  }, [isOpen]);

  // ESC key + focus trap
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  if (typeof document === 'undefined') return null;

  const safeLinkedin = getSafeExternalUrl(alumnus?.linkedin);

  return createPortal(
    <AnimatePresence>
      {alumnus && (
        <m.div
          key="alumni-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: MOTION_EASE }}
          onClick={handleClose}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-[#061230]/80"
          role="dialog"
          aria-modal="true"
          aria-labelledby="alumni-modal-title"
        >
          <m.div
            ref={dialogRef}
            key={alumnus.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[20px] bg-white border border-[#0B5FB5]/20 p-5 sm:p-7 text-[#0A1A3F] shadow-2xl"
          >
            {/* Top accent bar & close button */}
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="h-1 w-14 rounded-full bg-gradient-to-r from-[#29B6FF] to-[#0B5FB5]" />
                {alumnus.isDemo && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D8403C]/12 border border-[#D8403C]/35 text-[#A1201D]">
                    Sample Preview
                  </span>
                )}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                aria-label="Close alumnus details"
                className="p-2 rounded-xl border border-[#0B5FB5]/20 hover:border-[#29B6FF] hover:bg-[#F4F8FF] text-[#0A1A3F] transition-colors press-feedback"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              {/* Larger 4:5 Portrait Frame */}
              <div className="sm:col-span-5">
                <div className="aspect-[4/5] w-full rounded-[16px] overflow-hidden border border-[#0B5FB5]/15 bg-[#F4F8FF] flex items-center justify-center">
                  {alumnus.resolvedPhotoSrc ? (
                    <img
                      src={alumnus.resolvedPhotoSrc}
                      alt={
                        [alumnus.name, alumnus.currentRole, alumnus.company, alumnus.place]
                          .filter(Boolean)
                          .join(' — ') || alumnus.name
                      }
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0B5FB5]/15 to-[#29B6FF]/22 border-2 border-[#0B5FB5]/30 text-[#0A1A3F] font-heading font-extrabold text-3xl flex items-center justify-center"
                    >
                      {alumnus.initials}
                    </div>
                  )}
                </div>
              </div>

              {/* Alumnus Details */}
              <div className="sm:col-span-7 space-y-4 min-w-0">
                <div className="space-y-2">
                  {alumnus.course && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0B5FB5]/10 border border-[#0B5FB5]/30 text-[#0B5FB5]">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{alumnus.course}</span>
                    </span>
                  )}

                  <h2
                    id="alumni-modal-title"
                    className="font-heading text-2xl font-extrabold text-[#0A1A3F] leading-tight"
                  >
                    {alumnus.name}
                  </h2>

                  {typeof alumnus.batchYear === 'number' && (
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334766]">
                      <Calendar className="w-4 h-4 text-[#0B5FB5] shrink-0" aria-hidden="true" />
                      <span>Batch of {alumnus.batchYear}</span>
                    </p>
                  )}
                </div>

                {/* Metadata Grid (Role, Company, Place when present) */}
                {(alumnus.currentRole || alumnus.company || alumnus.place) && (
                  <dl className="space-y-2.5 pt-2 border-t border-[#0B5FB5]/10 text-sm">
                    {alumnus.currentRole && (
                      <div className="flex items-start gap-2.5">
                        <Briefcase className="w-4 h-4 text-[#0B5FB5] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="sr-only">Role</dt>
                          <dd className="font-semibold text-[#0A1A3F]">{alumnus.currentRole}</dd>
                        </div>
                      </div>
                    )}
                    {alumnus.company && (
                      <div className="flex items-start gap-2.5">
                        <Building2 className="w-4 h-4 text-[#0B5FB5] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="sr-only">Company</dt>
                          <dd className="text-[#334766] font-medium">{alumnus.company}</dd>
                        </div>
                      </div>
                    )}
                    {alumnus.place && (
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#D8403C] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="sr-only">Place</dt>
                          <dd className="text-[#334766]">{alumnus.place}</dd>
                        </div>
                      </div>
                    )}
                  </dl>
                )}

                {/* Quote (only when present) */}
                {alumnus.quote && (
                  <blockquote className="p-4 rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15 space-y-2">
                    <Quote className="w-4 h-4 text-[#0B5FB5]" aria-hidden="true" />
                    <p className="text-sm text-[#334766] leading-relaxed italic">
                      &ldquo;{alumnus.quote}&rdquo;
                    </p>
                  </blockquote>
                )}

                {/* LinkedIn Button (only when link exists) */}
                {safeLinkedin && (
                  <div className="pt-2">
                    <a
                      href={safeLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold transition-colors press-feedback"
                    >
                      <span>View LinkedIn Profile</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
