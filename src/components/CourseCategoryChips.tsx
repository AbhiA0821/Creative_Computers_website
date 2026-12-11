import React from 'react';
import { CourseFilterKey, CourseFilterTab, getCourseFilterTabs } from '@/data/courses';

interface CourseCategoryChipsProps {
  activeCategory: CourseFilterKey;
  onSelect: (category: CourseFilterKey) => void;
  tabs?: CourseFilterTab[];
  className?: string;
}

/**
 * Shared course category filter chips (All | CAD / CAM / CAE | CNC | AI & Smart Tech)
 * generated dynamically from COURSES data so Home and /courses stay synchronized.
 */
export const CourseCategoryChips: React.FC<CourseCategoryChipsProps> = ({
  activeCategory,
  onSelect,
  tabs = getCourseFilterTabs(),
  className = '',
}) => {
  return (
    <div
      className={`flex flex-wrap gap-2 ${className}`}
      role="tablist"
      aria-label="Course categories"
    >
      {tabs.map((tab) => {
        const isSelected = activeCategory === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelect(tab.key)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[12px] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all press-feedback focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29B6FF] ${
              isSelected
                ? 'bg-[#0B5FB5] text-white shadow-royal-glow'
                : 'bg-[var(--surface-chip-bg)] text-[var(--surface-chip-text)] border border-[var(--surface-chip-border)] hover:border-[#29B6FF]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                isSelected ? 'bg-[#061230]/45 text-white' : 'bg-[#0B5FB5]/10 text-[#0B5FB5]'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
