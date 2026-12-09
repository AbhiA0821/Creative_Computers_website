import { COURSES } from './courses';
import {
  FOUNDED_YEAR,
  PLACEMENT_RATE,
  STUDENTS_TRAINED,
  getYearsOfExperience,
} from '@/config/siteConfig';

export interface StatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  sublabel: string;
}

/**
 * Dynamic, honest stats — computed from FOUNDED_YEAR (1999) and COURSES.length.
 * Optional STUDENTS_TRAINED and PLACEMENT_RATE appear ONLY when configured in siteConfig.ts.
 */
export function getStatsItems(): StatItem[] {
  const items: StatItem[] = [
    {
      id: 'experience',
      value: getYearsOfExperience(),
      suffix: '+',
      label: 'Years of Experience',
      sublabel: `Since ${FOUNDED_YEAR}`,
    },
    {
      id: 'courses',
      value: COURSES.length,
      suffix: '',
      label: 'Courses Offered',
      sublabel: 'CAD, CAM, CAE, CNC/VMC/HMC & AI',
    },
    {
      id: 'founded',
      value: FOUNDED_YEAR,
      suffix: '',
      label: 'Founded',
      sublabel: 'Ichalkaranji, Maharashtra',
    },
  ];

  if (STUDENTS_TRAINED.trim()) {
    const num = parseInt(STUDENTS_TRAINED.replace(/[^0-9]/g, ''), 10);
    if (!Number.isNaN(num)) {
      items.push({
        id: 'students',
        value: num,
        suffix: STUDENTS_TRAINED.includes('+') ? '+' : '',
        label: 'Students Trained',
        sublabel: 'Verified Institute Record',
      });
    }
  }

  if (PLACEMENT_RATE.trim()) {
    const num = parseInt(PLACEMENT_RATE.replace(/[^0-9]/g, ''), 10);
    if (!Number.isNaN(num)) {
      items.push({
        id: 'placement',
        value: num,
        suffix: PLACEMENT_RATE.includes('%') ? '%' : '',
        label: 'Placement Rate',
        sublabel: 'Verified Institute Record',
      });
    }
  }

  return items;
}

export interface MilestoneItem {
  year: string;
  title: string;
  description: string;
  isPlaceholder?: boolean;
}

export const MILESTONES_PLACEHOLDERS: MilestoneItem[] = [
  {
    year: String(FOUNDED_YEAR),
    title: 'Founded in Ichalkaranji',
    description:
      'Creative Computers began in 1999 at Ichalkaranji, practicing AutoCAD, CAD/CAM and CNC to provide quality, innovative and reliable technological solutions.',
    isPlaceholder: false,
  },
  {
    year: 'Placeholder Phase',
    title: 'CAD, CAM & CNC/VMC Lab Expansion (Editable)',
    description:
      'Editable milestone placeholder — replace with the exact year and story of your CNC/VMC/HMC and multi-domain CAD lab expansion.',
    isPlaceholder: true,
  },
  {
    year: 'Placeholder Phase',
    title: 'Industry & Placement Partnerships (Editable)',
    description:
      'Editable milestone placeholder — add key OEM training milestones, batch records, or institutional recognitions here.',
    isPlaceholder: true,
  },
  {
    year: 'Today',
    title: 'Advanced AI Technology Era',
    description:
      'Integrating AI-assisted generative design, smart CAM toolpath optimization, and hands-on CAD/CNC training for modern engineers.',
    isPlaceholder: false,
  },
];

export interface FacultyItem {
  id: string;
  name: string;
  designation: string;
  expertise: string;
  experience: string;
  bio: string;
}

export const FACULTY_PLACEHOLDERS: FacultyItem[] = [
  {
    id: 'fac-1',
    name: 'Senior CAD/CAM Lead (Editable Placeholder)',
    designation: 'Mechanical CAD, CAM & CNC/VMC Trainer',
    expertise: 'Mechanical CAD, GD&T, Multi-Axis CAM, Fanuc/Siemens VMC',
    experience: 'Editable Experience Placeholder',
    bio: 'Replace with actual trainer name, qualifications, and teaching experience in src/data/statsAndTestimonials.ts.',
  },
  {
    id: 'fac-2',
    name: 'Architecture & Interior Mentor (Editable Placeholder)',
    designation: 'Civil, Interior CAD & V-Ray Specialist',
    expertise: 'Civil Drafting, Interior Detailing, SketchUp Pro & V-Ray',
    experience: 'Editable Experience Placeholder',
    bio: 'Replace with actual trainer name, studio background, and mentoring focus in src/data/statsAndTestimonials.ts.',
  },
  {
    id: 'fac-3',
    name: 'CAE & AI Smart Tech Trainer (Editable Placeholder)',
    designation: 'CAE Analysis & AI Smart Manufacturing Instructor',
    expertise: 'FEA Structural/Thermal Analysis, Generative Design & AI Workflows',
    experience: 'Editable Experience Placeholder',
    bio: 'Replace with actual trainer name and industrial R&D background in src/data/statsAndTestimonials.ts.',
  },
];

export const SOFTWARE_MARQUEE = [
  'AutoCAD',
  'SketchUp',
  'V-Ray',
  'CAM',
  'CNC',
  'VMC',
  'HMC',
];
