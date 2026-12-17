import { SpeakingCriterionKey } from '@/types/onlineTest';

export const DEFAULT_RECORDING_RETENTION_DAYS = 90;

/**
 * Editable pool of Round 2 random speaking topics.
 * When Round 2 (Task 2) uses random topics, each candidate receives one topic chosen at random.
 */
export const ROUND_2_RANDOM_TOPICS: readonly string[] = [
  'How practical skills like CAD, CAM, and CNC help engineers build a strong career.',
  'Describe a project, machine, or design problem you worked on and what you learned.',
  'Why accuracy, planning, and safety matter in workshops and modern manufacturing.',
  'How AI and automation are changing engineering design and manufacturing jobs.',
  'Qualities of a good team member in an engineering workplace or factory.',
  'How continuous technical training after college helps freshers become job-ready.',
  'Explain any technical tool, software, or machine you like and why it is useful.',
  'In engineering and production, what matters more: speed or quality? Share your view.',
  'Describe a situation where teamwork or clear communication helped solve a difficult task.',
  'How good communication skills help an engineer succeed in interviews and the workplace.',
  'Practical steps you would suggest to reduce mistakes and improve quality in a workshop.',
  'Where do you see yourself in your technical career over the next three years?',
];

export interface SpeakingCriterionDescriptor {
  key: SpeakingCriterionKey;
  label: string;
  descriptors: {
    1: string;
    3: string;
    5: string;
  };
}

/**
 * Editable Communication (Speaking) Rubric — 1 to 5 scale per criterion.
 * Descriptors ensure consistent staff-only evaluation across evaluators.
 */
export const SPEAKING_RUBRIC_CRITERIA: readonly SpeakingCriterionDescriptor[] = [
  {
    key: 'fluency',
    label: 'Fluency',
    descriptors: {
      1: 'Frequent long pauses or hesitation that breaks meaning.',
      3: 'Generally steady pace with occasional natural pauses.',
      5: 'Smooth, natural flow with minimal hesitation.',
    },
  },
  {
    key: 'pronunciation',
    label: 'Pronunciation',
    descriptors: {
      1: 'Frequent mispronunciations that make words hard to follow.',
      3: 'Mostly clear and understandable despite minor mother-tongue influence.',
      5: 'Consistently clear articulation and natural word stress.',
    },
  },
  {
    key: 'grammar',
    label: 'Grammar',
    descriptors: {
      1: 'Frequent basic tense or sentence-structure errors.',
      3: 'Meaning is clear using simple structures with minor errors.',
      5: 'Accurate tense, agreement, and varied sentence forms.',
    },
  },
  {
    key: 'vocabulary',
    label: 'Vocabulary',
    descriptors: {
      1: 'Very limited word choice; frequent repetition.',
      3: 'Adequate everyday and technical terms for the prompt.',
      5: 'Precise, varied vocabulary suited to the topic.',
    },
  },
  {
    key: 'confidence',
    label: 'Confidence',
    descriptors: {
      1: 'Very soft or hesitant delivery throughout.',
      3: 'Audible and composed through most of the response.',
      5: 'Clear voice projection and poised delivery.',
    },
  },
  {
    key: 'relevance',
    label: 'Relevance',
    descriptors: {
      1: 'Off-topic or reads only fragments of the prompt.',
      3: 'Addresses the main prompt with basic supporting points.',
      5: 'Directly addresses the task clearly and completely.',
    },
  },
];

export interface SpeakingLevelThreshold {
  minScore: number;
  label: string;
}

/** Editable speaking level thresholds (average 1.0 - 5.0 across both tasks). */
export const SPEAKING_LEVEL_BANDS: readonly SpeakingLevelThreshold[] = [
  { minScore: 4.0, label: 'Advanced' },
  { minScore: 2.5, label: 'Intermediate' },
  { minScore: 1.0, label: 'Beginner' },
];

export function getSpeakingLevelLabel(avgScore: number): string {
  const sorted = [...SPEAKING_LEVEL_BANDS].sort((a, b) => b.minScore - a.minScore);
  return sorted.find((b) => avgScore >= b.minScore)?.label ?? 'Beginner';
}
