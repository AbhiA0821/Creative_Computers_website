import React, { useEffect } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { X, Clock, Award, Cpu, CheckCircle2, ArrowRight, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CourseItem } from '@/data/courses';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE } from '@/motion';

interface CourseDetailModalProps {
  course: CourseItem | null;
  onClose: () => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({ course, onClose }) => {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (course) {
      window.addEventListener('keydown', onKey);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [course, onClose]);

  return (
    <AnimatePresence>
      {course && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: MOTION_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061230]/80"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
        >
          <m.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[20px] bg-white border border-[#0B5FB5]/20 p-6 sm:p-8 text-[#0A1A3F] shadow-2xl"
          >
            <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#29B6FF] to-[#0B5FB5] mb-4" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#0B5FB5]/10 border border-[#0B5FB5]/30 text-[#0B5FB5] mb-2">
                  {course.category}
                </span>
                <h3 id="course-modal-title" className="font-heading text-xl sm:text-2xl font-bold text-[#0A1A3F]">
                  {course.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close course details"
                className="p-2 rounded-xl border border-[#0B5FB5]/20 hover:border-[#29B6FF] text-[#0A1A3F] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-sm sm:text-base text-[#334766] leading-relaxed">
              {course.shortDesc}
            </p>

            {/* Quick Metadata */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15">
                <Clock className="w-4 h-4 text-[#0B5FB5] shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#475569]">
                    Duration
                  </p>
                  <p className="text-sm font-semibold text-[#0A1A3F]">{course.duration}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/15">
                <Award className="w-4 h-4 text-[#D8403C] shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#475569]">
                    Track Level
                  </p>
                  <p className="text-sm font-semibold text-[#0A1A3F]">{course.level}</p>
                </div>
              </div>
            </div>

            {/* AI Technology Highlight */}
            <div className="mt-5 p-4 rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/20 flex items-start gap-3">
              <Cpu className="w-5 h-5 text-[#0B5FB5] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5]">
                  Advanced AI Technology Integration
                </p>
                <p className="text-sm mt-1 text-[#334766]">
                  {course.aiIntegration}
                </p>
              </div>
            </div>

            {/* Modules & Outcomes */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5] mb-2.5">
                  Core Curriculum Modules
                </h4>
                <ul className="space-y-2 text-sm">
                  {course.modules.map((mod) => (
                    <li key={mod} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0B5FB5] mt-2 shrink-0" />
                      <span className="text-[#334766]">{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0B5FB5] mb-2.5">
                  Career Outcomes
                </h4>
                <ul className="space-y-2 text-sm">
                  {course.outcomes.map((out) => (
                    <li key={out} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0B5FB5] shrink-0 mt-0.5" />
                      <span className="text-[#334766]">{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Software / Tools */}
            <div className="mt-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-2">
                <Wrench className="w-3.5 h-3.5 text-[#D8403C]" />
                <span>Tools &amp; Lab Platforms</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {course.tools.map((tool) => (
                  <span
                    key={tool}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-[#F4F8FF] border border-[#0B5FB5]/20 text-[#0A1A3F]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[#0B5FB5]/15 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-[#475569]">
                Includes project portfolio &amp; placement assistance
              </span>
              <Link
                to={`/enquiry?course=${encodeURIComponent(course.name)}`}
                onClick={onClose}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 btn-primary-red text-sm font-semibold"
              >
                <span>Enquire for This Course</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
