import { FOUNDED_YEAR, getYearsOfExperience, siteConfig } from '@/config/siteConfig';

export interface AboutCardItem {
  id: 'mission' | 'goal' | 'philosophy';
  title: string;
  text: string;
}

export type FacilityUnderOneRoofIcon =
  | 'training'
  | 'consultancy'
  | 'placement'
  | 'industrial-visit'
  | 'design-drafting'
  | 'onsite-training';

export interface FacilityUnderOneRoofItem {
  id: string;
  title: string;
  icon: FacilityUnderOneRoofIcon;
}

export interface SmartMfgNodeItem {
  id: string;
  step: string;
  title: string;
  icon: 'compass' | 'cpu' | 'layers' | 'cog' | 'check';
  detail: string;
  telemetry: string;
}

export interface LabFacilityItem {
  title: string;
  desc: string;
  src: string;
  w: number;
  h: number;
}

export const SERVICE_AREAS: readonly string[] = [
  'Ichalkaranji',
  'Pune',
  'Jaysingpur',
  'Kolhapur',
  'Mumbai',
  'Sangli',
  'Yadrav',
  'Hatkanangale',
  'Tardal',
  'Atigre',
  'Majale',
  'Miraj',
  'Kurundwad',
  'Kabnur',
  'Shahapur',
  'Nipani',
  'Chikodi',
  'Belgaum',
  'Kankavali',
  'Ghosarwad',
  'Koruchi',
  'Ashta',
  'Jaipur',
];

export const TRUST_BADGE_TEXT = 'Member of Ichalkaranji Engineering Association';

export const FACILITIES_UNDER_ONE_ROOF: readonly FacilityUnderOneRoofItem[] = [
  { id: 'training', title: 'Training', icon: 'training' },
  { id: 'consultancy', title: 'Consultancy', icon: 'consultancy' },
  { id: 'job-placement', title: 'Job Placement', icon: 'placement' },
  { id: 'industrial-visit', title: 'Industrial Visit', icon: 'industrial-visit' },
  { id: 'design-drafting', title: 'Design & Drafting', icon: 'design-drafting' },
  { id: 'onsite-training', title: 'On-Site Training', icon: 'onsite-training' },
];

export const AREAS_OF_EXPERTISE: readonly string[] = [
  'CAD Mechanical',
  'CNC / VMC / HMC',
  'CAD/CAM',
  'CATIA / Pro-E / UG',
  'SolidWorks / Solid Edge',
  'CAD Electrical',
  'CAD Textile',
  'CAD Sheet Metal',
  'CAD Packaging',
];

export const ABOUT_CORE_CARDS: readonly AboutCardItem[] = [
  {
    id: 'mission',
    title: 'Our Mission',
    text: 'Creative is committed to providing quality, innovative and reliable technological solutions to support the education and training needs of current and future generations.',
  },
  {
    id: 'goal',
    title: 'Our Goal: Total Solutions',
    text: "Using the world's most advanced technology, Creative aims to provide 'Total Solutions', incorporating the highest level of technical assistance in terms of consultancy, training and courseware support.",
  },
  {
    id: 'philosophy',
    title: 'Training & Placement Philosophy',
    text: '"Master in Training & Placement" means every module concludes with real drawings, simulations, G-code checks, and placement interview readiness.',
  },
];

export const SMART_MFG_NODES: readonly SmartMfgNodeItem[] = [
  {
    id: 'cad',
    step: '01',
    title: 'Parametric CAD Modeling',
    icon: 'compass',
    detail:
      'Engineers construct tolerance-driven 3D mechanical parts, sheet metal enclosures, or architectural assemblies.',
    telemetry: 'Tolerance Stack: ±0.02 mm • GD&T Verified',
  },
  {
    id: 'ai',
    step: '02',
    title: 'AI Generative Optimization',
    icon: 'cpu',
    detail:
      'AI co-pilots evaluate stress paths, suggest weight-saving rib topologies, and flag drafting errors automatically.',
    telemetry: 'Design Validation • Automated Checks',
  },
  {
    id: 'cam',
    step: '03',
    title: 'AI-Optimized CAM Toolpaths',
    icon: 'layers',
    detail:
      'High-speed roughing and finishing toolpaths are generated with collision checks and smart feed/speed tuning.',
    telemetry: 'Collision Checked • Optimal Toolpath Strategy',
  },
  {
    id: 'cnc',
    step: '04',
    title: 'CNC / VMC / HMC Execution',
    icon: 'cog',
    detail:
      'Clean Fanuc/Siemens G-code runs on VMC/HMC hardware with accurate G54 work offsets and tool compensation.',
    telemetry: 'G54 Work Offsets • Production Machining',
  },
  {
    id: 'place',
    step: '05',
    title: 'Inspection & Placement',
    icon: 'check',
    detail:
      'First-article inspection, portfolio packaging, and direct placement readiness for design & manufacturing firms.',
    telemetry: 'Master in Training & Placement',
  },
];

export const ABOUT_LAB_FACILITIES: readonly LabFacilityItem[] = [
  {
    title: 'High-Spec CAD & Visualization Lab',
    desc: 'Dedicated workstations for smooth 3D assemblies, architectural modeling, and FEA simulation.',
    src: '/assets/site/banner-blueprint-monitor.webp',
    w: 1432,
    h: 736,
  },
  {
    title: 'CNC / VMC / HMC Programming Bay',
    desc: 'Controller simulators and live machine practice for Turning, Vertical & Horizontal Machining Centers.',
    src: '/assets/site/lab-cnc-vmc-machine.webp',
    w: 286,
    h: 611,
  },
  {
    title: 'Tri-Display Smart Tech Studio',
    desc: 'Integrated CAD, CAM, and AI workflow demonstrations for industrial upskilling batches.',
    src: '/assets/site/banner-tri-screen-cnc.webp',
    w: 1432,
    h: 736,
  },
];

export function getAboutStory() {
  const years = getYearsOfExperience();
  return {
    years,
    foundedYear: FOUNDED_YEAR,
    badgeLabel: `Since ${FOUNDED_YEAR} • ${years}+ Years`,
    headingStart: 'Global Technology for',
    headingHighlight: 'Innovative Engineers',
    tagline: siteConfig.brand.primaryTagline,
    storyText: `"Creative" Auto CAD, CAD/CAM and CNC has been the subject of our profound interest and achievement. We have practiced AutoCAD, CAD/CAM and CNC for more than ${years}+ years. Design is the basic step in the engineering field, and it is our prime motto to make engineering people aware of the pros and cons of design.`,
    serviceAreasHeading: 'Serving engineering professionals, students and surrounding areas across:',
    serviceAreas: SERVICE_AREAS,
    trustBadge: TRUST_BADGE_TEXT,
  };
}

export function getHomeAboutTeaser() {
  const years = getYearsOfExperience();
  return {
    eyebrow: `Since ${FOUNDED_YEAR} • ${TRUST_BADGE_TEXT}`,
    title: 'Practicing Auto CAD, CAD/CAM & CNC for',
    highlight: `${years}+ Years`,
    story: `"Creative" Auto CAD, CAD/CAM and CNC has been the subject of our profound interest and achievement. We have practiced AutoCAD, CAD/CAM and CNC for more than ${years}+ years. Design is the basic step in the engineering field, and it is our prime motto to make engineering people aware of the pros and cons of design.`,
    goalTitle: 'Our Goal: Total Solutions',
    goalText:
      "Using the world's most advanced technology, Creative aims to provide 'Total Solutions', incorporating the highest level of technical assistance in terms of consultancy, training and courseware support.",
    serviceAreas: SERVICE_AREAS,
    ctaLabel: 'Read Our Story & Facilities',
    ctaTo: '/about',
  };
}

export function getFooterAboutSummary(): string {
  const years = getYearsOfExperience();
  return `Since ${FOUNDED_YEAR} (${years}+ years). Providing quality, innovative and reliable AutoCAD, CAD/CAM and CNC training, consultancy and Total Solutions in Ichalkaranji and surrounding areas.`;
}
