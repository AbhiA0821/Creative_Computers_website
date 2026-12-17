import { SectionReportRow } from '@/types/onlineTest';

export interface ReportVerdictBand {
  minPercent: number;
  label: string;
  description: string;
  tone: 'red' | 'amber' | 'cyan' | 'green';
}

/**
 * Editable performance verdict thresholds (placeholders for institute tuning).
 * Evaluated from highest minPercent down to lowest.
 */
export const REPORT_VERDICT_BANDS: readonly ReportVerdictBand[] = [
  {
    minPercent: 80,
    label: 'Excellent',
    description: 'Strong grasp across core reasoning, language, and technical fundamentals.',
    tone: 'green',
  },
  {
    minPercent: 60,
    label: 'Good',
    description: 'Solid foundation with room to sharpen speed and specialized technical accuracy.',
    tone: 'cyan',
  },
  {
    minPercent: 40,
    label: 'Developing',
    description: 'Understanding is building; focused practice in weaker sections is recommended.',
    tone: 'amber',
  },
  {
    minPercent: 0,
    label: 'Needs Practice',
    description: 'Start with guided fundamentals and hands-on foundation exercises.',
    tone: 'red',
  },
];

export function getVerdictBand(percentage: number): ReportVerdictBand {
  const sorted = [...REPORT_VERDICT_BANDS].sort((a, b) => b.minPercent - a.minPercent);
  return sorted.find((b) => percentage >= b.minPercent) ?? sorted[sorted.length - 1];
}

export const REPORT_STRENGTH_TEMPLATES = {
  highSection: (section: string, pct: number) =>
    `Consistent performance in ${section} (${pct}%), demonstrating accuracy on core items.`,
  highAccuracy: (acc: number) =>
    `Attempted-question accuracy reached ${acc}%, showing careful selection rather than guessing.`,
  pacedWell: 'Balanced pacing across the written assessment without rushing.',
};

export const REPORT_IMPROVEMENT_TEMPLATES = {
  lowSection: (section: string, pct: number) =>
    `Review fundamentals and timed practice drills for ${section} (${pct}%).`,
  skippedQuestions: (count: number) =>
    `${count} question${count === 1 ? ' was' : 's were'} left unanswered; allocate brief review time before submitting.`,
  multiSelectReminder:
    'For multi-select technical questions, verify every matching option because partial selections receive 0 marks.',
};

export interface SuggestedNextStep {
  headline: string;
  detail: string;
  primaryLinkLabel: string;
  primaryLinkTo: string;
  secondaryLinkLabel: string;
  secondaryLinkTo: string;
}

export function buildStrengthsAndImprovements(params: {
  sectionBreakdown: SectionReportRow[];
  attemptedAccuracy: number;
  unansweredCount: number;
  totalTimeSeconds: number;
  allowedTimeSeconds: number;
  percentage: number;
}): {
  strengths: string[];
  improvements: string[];
  nextStep: SuggestedNextStep;
} {
  const strengths: string[] = [];
  const improvements: string[] = [];

  const strongSections = params.sectionBreakdown.filter((s) => s.percentage >= 70);
  strongSections.forEach((s) => {
    strengths.push(REPORT_STRENGTH_TEMPLATES.highSection(s.section, s.percentage));
  });

  if (params.attemptedAccuracy >= 75) {
    strengths.push(REPORT_STRENGTH_TEMPLATES.highAccuracy(params.attemptedAccuracy));
  }

  if (params.totalTimeSeconds <= params.allowedTimeSeconds * 0.9 && params.unansweredCount === 0) {
    strengths.push(REPORT_STRENGTH_TEMPLATES.pacedWell);
  }

  if (strengths.length === 0) {
    strengths.push('Completed the structured assessment and established a clear baseline to build upon.');
  }

  const weakSections = params.sectionBreakdown.filter((s) => s.percentage < 60);
  weakSections.forEach((s) => {
    improvements.push(REPORT_IMPROVEMENT_TEMPLATES.lowSection(s.section, s.percentage));
  });

  if (params.unansweredCount > 0) {
    improvements.push(REPORT_IMPROVEMENT_TEMPLATES.skippedQuestions(params.unansweredCount));
  }

  if (weakSections.some((s) => s.section.toLowerCase().includes('technical'))) {
    improvements.push(REPORT_IMPROVEMENT_TEMPLATES.multiSelectReminder);
  }

  if (improvements.length === 0) {
    improvements.push('Continue practicing mixed multi-concept technical questions to maintain sharpness.');
  }

  // Suggested next step using exact existing course names only, with zero placement/job promises
  let nextStep: SuggestedNextStep;
  if (params.percentage >= 75) {
    nextStep = {
      headline: 'Explore Specialized Engineering & Smart Tech Tracks',
      detail:
        'You are ready to explore practical programs such as CAD Mechanical Design, CNC / VMC / HMC Programming & Operation, or AI-assisted design and smart manufacturing.',
      primaryLinkLabel: 'Explore All 12 Courses',
      primaryLinkTo: '/courses',
      secondaryLinkLabel: 'Book Career Counselling',
      secondaryLinkTo: '/enquiry',
    };
  } else {
    nextStep = {
      headline: 'Build Hands-On Foundations With Guided Lab Training',
      detail:
        'Discuss a structured learning path covering core drafting, CAD Mechanical Design, CAM Programming, or CAE (Analysis) with our instructors.',
      primaryLinkLabel: 'View Course Syllabus & Fees',
      primaryLinkTo: '/courses',
      secondaryLinkLabel: 'Enquire for Guidance',
      secondaryLinkTo: '/enquiry',
    };
  }

  return { strengths, improvements, nextStep };
}
