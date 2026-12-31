/**
 * Central Site Configuration — Creative Computers
 * ------------------------------------------------
 * Edit founded year, optional metrics, course config, social links,
 * department contact emails, and API endpoints in one place.
 */

export const GOOGLE_FORM_COURSE_OPTIONS = [
  'CAD Mechanical Design',
  'CAD Sheet Metal',
  'CAD Civil & Architecture Design',
  'CAD Interior Design',
  'CAD Electrical Design',
  'CAD Textile Design',
  'CAD Packaging Design',
  'SketchUp with V-Ray',
  'CAM Programming',
  'CNC / VMC / HMC Programming & Operation',
  'CAE (Analysis)',
  'AI-assisted design and smart manufacturing',
  'Other / Not sure',
] as const;

export const FOUNDED_YEAR = 1999;

export function getYearsOfExperience(): number {
  return Math.max(1, new Date().getFullYear() - FOUNDED_YEAR);
}

/**
 * Optional Metrics (Leave empty '' to hide those stat cards until verified data is ready)
 */
export const STUDENTS_TRAINED = '';
export const PLACEMENT_RATE = '';
export const STUDENTS_PLACED = ''; // Add only a number you can prove

export const HOME_FEATURED_COURSE_IDS = [
  'cad-mechanical-design',
  'cam-programming',
  'cnc-vmc-hmc-programming',
] as const;

/**
 * Social URL Placeholders
 * Replace empty strings or update with your official institute profiles.
 * Any empty URL automatically hides its button on Contact Us & Footer.
 */
export const LINKEDIN_URL = 'https://www.linkedin.com/company/creative-computers-ichalkaranji';
export const INSTAGRAM_URL = 'https://www.instagram.com/creative_computers_ichalkaranji';
export const YOUTUBE_URL = 'https://www.youtube.com/@creativecomputersichalkaranji';

const WHATSAPP_PREFILL_TEXT = encodeURIComponent(
  'Hello Creative Computers, I would like to know more about your courses.'
);

export type ContactEmailId =
  | 'info'
  | 'admissions'
  | 'courses'
  | 'support'
  | 'careers'
  | 'admin';

export interface ContactEmailEntry {
  id: ContactEmailId;
  label: string;
  address: string;
  purpose: string;
  isPlaceholder: boolean;
}

export const SHOW_EMAILS = true;
export const PRIMARY_EMAIL_ID: ContactEmailId = 'info';

// Official institute contact emails
export const CONTACT_EMAILS: ContactEmailEntry[] = [
  {
    id: 'info',
    label: 'General Enquiries',
    address: 'creativecomputers42@gmail.com',
    purpose: 'General questions about Creative Computers',
    isPlaceholder: false,
  },
  {
    id: 'admissions',
    label: 'Admissions',
    address: 'creativecomputers42@gmail.com',
    purpose: 'Admission process and enrolment',
    isPlaceholder: false,
  },
  {
    id: 'courses',
    label: 'Courses',
    address: 'creativecomputers42@gmail.com',
    purpose: 'Course content, duration and fees',
    isPlaceholder: false,
  },
  {
    id: 'support',
    label: 'Student Support',
    address: 'creativecomputers42@gmail.com',
    purpose: 'Help for current students',
    isPlaceholder: false,
  },
  {
    id: 'careers',
    label: 'Careers',
    address: 'creativecomputers42@gmail.com',
    purpose: 'Jobs, training and placement partnerships',
    isPlaceholder: false,
  },
  {
    id: 'admin',
    label: 'Administration',
    address: 'creativecomputers42@gmail.com',
    purpose: 'Official and administrative matters',
    isPlaceholder: false,
  },
];

export function getVisibleContactEmails(): ContactEmailEntry[] {
  if (!SHOW_EMAILS) return [];
  return CONTACT_EMAILS.filter((entry) => Boolean(entry.address && entry.address.trim()));
}

export function getContactEmailById(id: ContactEmailId): ContactEmailEntry | null {
  if (!SHOW_EMAILS) return null;
  return CONTACT_EMAILS.find((entry) => entry.id === id) ?? null;
}

export function getPrimaryContactEmail(): ContactEmailEntry | null {
  return getContactEmailById(PRIMARY_EMAIL_ID) ?? getVisibleContactEmails()[0] ?? null;
}

export function buildDepartmentMailtoHref(entry: ContactEmailEntry): string {
  const subject = `${entry.label} enquiry - Creative Computers website`;
  const body = `Hello Creative Computers (${entry.label}),\n\nI would like to reach out regarding ${entry.purpose.toLowerCase()}.\n`;
  return `mailto:${entry.address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const siteConfig = {
  brand: {
    name: 'Creative Computers',
    shortName: 'CREATIVE Training',
    foundedYear: FOUNDED_YEAR,
    membership: 'Member of Ichalkaranji Engineering Association',
    primaryTagline: 'Master in Training & Placement',
    secondaryTaglines: [
      'Global Technology for Innovative Engineers',
      'Unlock Your Power by Learning',
      'Now Learn with Advanced AI Technology',
    ],
  },
  metrics: {
    studentsTrained: STUDENTS_TRAINED,
    placementRate: PLACEMENT_RATE,
    studentsPlaced: STUDENTS_PLACED,
  },
  courses: {
    feeLabel: 'Standard Fee',
    feeNote:
      'Fees are indicative and may change. Please contact us for the latest batch and fee details.',
  },
  contact: {
    email: 'creativecomputers42@gmail.com',
    emailHref: 'mailto:creativecomputers42@gmail.com',
    phoneDisplay: '+91 93725 55234',
    phoneHref: 'tel:+919372555234',
    whatsappHref: `https://wa.me/919372555234?text=${WHATSAPP_PREFILL_TEXT}`,
    whatsappBaseHref: 'https://wa.me/919372555234',
    whatsappNumberRaw: '919372555234',
    address: 'Mahasatta Chowk, Ichalkaranji, Maharashtra, India',
    shortAddress: 'Mahasatta Chowk, Ichalkaranji',
    workingHours: 'Mon – Sat: 9:00 AM – 8:00 PM (Sunday by Appointment)',
    mapQuery: 'Mahasatta Chowk, Ichalkaranji, Maharashtra, India',
    googleMapsDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Mahasatta+Chowk+Shantinath+Jain+Mandir+Ichalkaranji+Maharashtra',
    googleMapsEmbedUrl:
      'https://maps.google.com/maps?q=Mahasatta%20Chowk%2C%20Shantinath%20Jain%20Mandir%2C%20Ichalkaranji%2C%20Maharashtra&t=&z=16&ie=UTF8&iwloc=&output=embed',
  },
  socials: {
    linkedin: LINKEDIN_URL,
    instagram: INSTAGRAM_URL,
    youtube: YOUTUBE_URL,
  },
  enquiryEndpoint: {
    emailJsServiceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
    emailJsTemplateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
    emailJsPublicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
    emailJsAutoReplyTemplateId: import.meta.env.VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID || '',
    apiEndpoint: import.meta.env.VITE_ENQUIRY_API_URL || '',
  },
  aiAssistant: {
    externalEndpoint: import.meta.env.VITE_AI_API_ENDPOINT || '',
  },
  onlineTests: {
    apiEndpoint: import.meta.env.VITE_TEST_API_URL || '',
  },
} as const;
