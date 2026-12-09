/**
 * Central Site Configuration — Creative Computers
 * ------------------------------------------------
 * Edit founded year, optional metrics, social links, contact details,
 * and EmailJS / API endpoints in one place.
 */

export const FOUNDED_YEAR = 1999;

export function getYearsOfExperience(): number {
  return Math.max(1, new Date().getFullYear() - FOUNDED_YEAR);
}

/**
 * Optional Metrics (Leave empty '' to hide those stat cards until verified data is ready)
 */
export const STUDENTS_TRAINED = '';
export const PLACEMENT_RATE = '';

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
  },
  contact: {
    phoneDisplay: '+91 93725 55234',
    phoneHref: 'tel:+919372555234',
    whatsappHref: `https://wa.me/919372555234?text=${WHATSAPP_PREFILL_TEXT}`,
    whatsappBaseHref: 'https://wa.me/919372555234',
    whatsappNumberRaw: '919372555234',
    // PLACEHOLDER: Replace with your verified institute email address.
    // While isEmailPlaceholder is true (or email is empty), the email row stays hidden on the public site.
    email: 'admissions@creativecomputers-ichalkaranji.example',
    isEmailPlaceholder: true,
    address: 'Mahasatta Chowk, Near Shantinath Jain Mandir, Ichalkaranji, Maharashtra, India',
    shortAddress: 'Mahasatta Chowk, Near Shantinath Jain Mandir, Ichalkaranji',
    workingHours: 'Mon – Sat: 9:00 AM – 8:00 PM (Sunday by Appointment)',
    mapQuery: 'Mahasatta Chowk, Shantinath Jain Mandir, Ichalkaranji, Maharashtra, India',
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
    apiEndpoint: import.meta.env.VITE_ENQUIRY_API_URL || '',
    destinationEmail:
      import.meta.env.VITE_ENQUIRY_TO_EMAIL || 'admissions@creativecomputers-ichalkaranji.example',
  },
  aiAssistant: {
    externalEndpoint: import.meta.env.VITE_AI_API_ENDPOINT || '',
  },
} as const;

export function hasVerifiedEmail(): boolean {
  return Boolean(siteConfig.contact.email && !siteConfig.contact.isEmailPlaceholder);
}
