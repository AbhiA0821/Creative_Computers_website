/**
 * Placement & Industry Partners Data — Creative Computers
 * ------------------------------------------------------
 * HOW TO ADD OR EDIT A PARTNER:
 * 1. Add or update an entry in `RAW_PARTNERS` below with:
 *    - `name`: Company / firm name in Title Case (keep acronyms like CNC, SPS, ACE, PNP, M/s.)
 *    - `place`: City or industrial town
 *    - `group`: Optional industrial group ('FIE Group' | 'Sanjay Ghodawat Group')
 *    - `sections`: One or more of 'major' | 'mechanical' | 'civil'
 *      (If a company belongs to two sections, keep ONE entry with both in `sections`)
 *    - `needsReview`: Optional internal flag (never shown to visitors).
 *      Once you verify an entry's details, change `needsReview: true` to `false` or remove it.
 * 2. The `id` is generated automatically from `name` via `slugifyPartnerId`.
 * 3. Keep colleges and polytechnics out of this file (workshops live in `pastWorkshops.ts`).
 */

export type PartnerSectionKey = 'major' | 'mechanical' | 'civil' | 'packaging';
export type PartnerFilterSectionKey = 'all' | PartnerSectionKey;
export type PartnerGroupName = 'FIE Group' | 'Sanjay Ghodawat Group';

export interface PlacementPartnerInput {
  name: string;
  place: string;
  group?: PartnerGroupName;
  sections: PartnerSectionKey[];
  needsReview?: boolean;
}

export interface PlacementPartner extends PlacementPartnerInput {
  id: string;
}

export interface PartnerSectionMeta {
  key: PartnerFilterSectionKey;
  label: string;
  badgeLabel: string;
  subtitle: string;
}

export const PLACEMENT_PARTNERS_INTRO =
  'Building Strong & Lasting Professional Relationships with Engineering Colleges, Industries, Engineering Consultants and Design Firms Across India.';

export const PARTNER_SECTION_META: Record<PartnerFilterSectionKey, PartnerSectionMeta> = {
  all: {
    key: 'all',
    label: 'All Partners',
    badgeLabel: 'All',
    subtitle: 'All industrial, mechanical consultancy, and civil design partners.',
  },
  major: {
    key: 'major',
    label: 'Major Clients',
    badgeLabel: 'Major Client',
    subtitle: 'On-site CNC / VMC and CAD / CAM training clients',
  },
  mechanical: {
    key: 'mechanical',
    label: 'Mechanical',
    badgeLabel: 'Mechanical',
    subtitle: 'Technical design and consultancy for mechanical industries',
  },
  civil: {
    key: 'civil',
    label: 'Civil',
    badgeLabel: 'Civil',
    subtitle: 'Architects, engineers, builders and interior designers',
  },
  packaging: {
    key: 'packaging',
    label: 'Packaging',
    badgeLabel: 'Packaging',
    subtitle: 'Packaging, print and carton manufacturing partners',
  },
};

export const PARTNER_SECTION_TABS: readonly PartnerFilterSectionKey[] = [
  'all',
  'major',
  'mechanical',
  'civil',
  'packaging',
];

export const PARTNER_GROUPS: readonly PartnerGroupName[] = [
  'FIE Group',
  'Sanjay Ghodawat Group',
];

export function slugifyPartnerId(name: string): string {
  return name
    .toLowerCase()
    .replace(/m\/s\.?/gi, 'ms')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const RAW_PARTNERS: PlacementPartnerInput[] = [
  /* ─── MAJOR CLIENTS (On-Site CNC / VMC, CAD / CAM Training Clients) ─── */
  {
    name: 'Saroj Engineers',
    place: 'Jaysingpur',
    group: 'FIE Group',
    sections: ['major', 'mechanical'],
  },
  {
    name: 'Net-Mech Engineering Pvt. Ltd.',
    place: 'Yadrav',
    group: 'FIE Group',
    sections: ['major'],
  },
  {
    name: 'Technovision',
    place: 'Jaysingpur',
    group: 'FIE Group',
    sections: ['major', 'mechanical'],
  },
  {
    name: 'Raj-Rajeshwari Founders',
    place: 'Ichalkaranji',
    sections: ['major'],
  },
  {
    name: 'Ganesh Quality Machine Tools Pvt. Ltd.',
    place: 'Tardal',
    sections: ['major'],
  },
  {
    name: 'Dynostar CNC Engineers',
    place: 'Ichalkaranji',
    sections: ['major'],
  },
  {
    name: 'Shakti Submersible Pumps',
    place: 'Ichalkaranji',
    sections: ['major'],
    needsReview: true,
  },
  {
    name: 'Sky Industries',
    place: 'Ichalkaranji',
    sections: ['major'],
  },
  {
    name: 'Ketkale Group of Industries',
    place: 'Hatkanangale',
    sections: ['major'],
  },
  {
    name: 'Hi-Tech Engineering',
    place: 'Hatkanangale',
    sections: ['major'],
    needsReview: true,
  },
  {
    name: 'Surajan Automation',
    place: 'Ichalkaranji',
    sections: ['major'],
  },
  {
    name: 'Kokalki Architecture & Engineers',
    place: 'Ichalkaranji',
    sections: ['major'],
    needsReview: true,
  },
  {
    name: 'Arundhati Color Cartons',
    place: 'Yadrav (Ichalkaranji)',
    sections: ['major', 'packaging'],
  },

  /* ─── MECHANICAL INDUSTRIES (Technical Design & Consultancy Clients) ─── */
  {
    name: 'Engineering Technologies Pvt. Ltd.',
    place: 'Jaysingpur',
    group: 'FIE Group',
    sections: ['mechanical'],
  },
  {
    name: 'Auto Parts',
    place: 'Jaysingpur',
    group: 'FIE Group',
    sections: ['mechanical'],
  },
  {
    name: 'Climex Engg. Enterprises',
    place: 'Ichalkaranji',
    group: 'FIE Group',
    sections: ['mechanical'],
  },
  {
    name: 'Met Alloy Founders Pvt. Ltd.',
    place: 'Ichalkaranji',
    group: 'FIE Group',
    sections: ['mechanical'],
  },
  {
    name: 'Autoline',
    place: 'Hatkanangale',
    group: 'FIE Group',
    sections: ['mechanical'],
  },
  {
    name: 'Victor CNC Engineering Works',
    place: 'Ichalkaranji',
    group: 'FIE Group',
    sections: ['mechanical'],
  },
  {
    name: 'PNP Techno Products',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Super Craft Foundry',
    place: 'Jaysingpur',
    sections: ['mechanical'],
  },
  {
    name: 'Vijay Engineering Works',
    place: 'Jaysingpur',
    sections: ['mechanical'],
  },
  {
    name: 'Shrenik Industries',
    place: 'Majale',
    group: 'Sanjay Ghodawat Group',
    sections: ['mechanical'],
  },
  {
    name: 'Balwant Industries',
    place: 'Jaysingpur',
    sections: ['mechanical'],
    needsReview: true,
  },
  {
    name: 'Kurkute Brothers Pvt. Ltd.',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Stud Auto Components',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Sanjay Founders Pvt. Ltd.',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
    needsReview: true,
  },
  {
    name: 'Subham Engineers',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Penta Mech Engineering',
    place: 'Yadrav',
    sections: ['mechanical'],
  },
  {
    name: 'Metallurgy Collaboration',
    place: 'Kolhapur',
    sections: ['mechanical'],
    needsReview: true,
  },
  {
    name: 'Paramount Engineers',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Wad Engineering Works',
    place: 'Jaysingpur',
    sections: ['mechanical'],
  },
  {
    name: 'Wheelcil Engineers',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
    needsReview: true,
  },
  {
    name: 'SPS Engineers',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Prakesh Offset Printing',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Ganesh Developments',
    place: 'Yadrav',
    sections: ['mechanical'],
    needsReview: true,
  },
  {
    name: 'ACE Valves Pvt. Ltd.',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'Creative Industries',
    place: 'Ichalkaranji',
    sections: ['mechanical'],
  },
  {
    name: 'New Sai Fiber',
    place: 'Miraj',
    sections: ['mechanical'],
    needsReview: true,
  },
  {
    name: 'Hi-Tech Group',
    place: 'Shri Laxmi Co-op Industrial Estate, Hatkanangale',
    sections: ['mechanical'],
  },
  {
    name: 'Samarth Metallurgicals (Unit 3)',
    place: 'Kallappanna Awade Integrated Textile Park',
    sections: ['mechanical'],
  },

  /* ─── CIVIL (Architects, Engineers, Builders & Interior Designers) ─── */
  {
    name: 'S. H. Jamadar Associates',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Bidre Architects, Engineers & Interior Designers',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Om Sai Associates',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Perfect Designers',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'S. P. Kulkarni',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Burle Subhash S.',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'Sanket Constructions',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'M/s. Shanti Constructions',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'M/s. Hulle Associates',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Nagesh Devate Architect',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Sankalp Constructions',
    place: 'Ichalkaranji',
    sections: ['civil'],
    needsReview: true,
  },
  {
    name: 'Mujawar M. M.',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Gafari Consultant',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Datta Developers',
    place: 'Kurundwad',
    sections: ['civil'],
  },
  {
    name: 'Koli Narayan',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'Sutar R. S.',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'Rajendra A. Anagali',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'Uni Tech Building Systems',
    place: 'Belgaum',
    sections: ['civil'],
  },
  {
    name: 'Lokare & Davale Associates',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Mahaling G. Muttappgol',
    place: 'Chikodi',
    sections: ['civil'],
  },
  {
    name: 'M. D. Kumbhar',
    place: 'Tardal',
    sections: ['civil'],
  },
  {
    name: 'Sheety & Shetty Associates',
    place: 'Ichalkaranji',
    sections: ['civil'],
    needsReview: true,
  },
  {
    name: 'Bhagwat Ravikant',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
  {
    name: 'Dalvi Architect',
    place: 'Kankavali',
    sections: ['civil'],
  },
  {
    name: 'Nalband Akhatar',
    place: 'Jaysingpur',
    sections: ['civil'],
  },
  {
    name: 'Akash Consultants',
    place: 'Ghosarwad',
    sections: ['civil'],
  },
  {
    name: 'Sun Consultant',
    place: 'Koruchi',
    sections: ['civil'],
  },
  {
    name: 'San Mud Technologies',
    place: 'Ichalkaranji',
    sections: ['civil'],
  },
];

export const PLACEMENT_PARTNERS: PlacementPartner[] = RAW_PARTNERS.map((entry) => ({
  ...entry,
  id: slugifyPartnerId(entry.name),
}));

export function getPartnerMonogram(name: string): string {
  const cleaned = name.replace(/m\/s\.?\s*/gi, '').trim();
  const words = cleaned
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getPartnersBySection(section: PartnerFilterSectionKey): PlacementPartner[] {
  if (section === 'all') return PLACEMENT_PARTNERS;
  return PLACEMENT_PARTNERS.filter((p) => p.sections.includes(section));
}

export function getPartnerSectionCounts(): Record<PartnerFilterSectionKey, number> {
  return {
    all: PLACEMENT_PARTNERS.length,
    major: PLACEMENT_PARTNERS.filter((p) => p.sections.includes('major')).length,
    mechanical: PLACEMENT_PARTNERS.filter((p) => p.sections.includes('mechanical')).length,
    civil: PLACEMENT_PARTNERS.filter((p) => p.sections.includes('civil')).length,
    packaging: PLACEMENT_PARTNERS.filter((p) => p.sections.includes('packaging')).length,
  };
}

export function getPartnerPlaces(): string[] {
  return Array.from(new Set(PLACEMENT_PARTNERS.map((p) => p.place))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getPartnerSummaryStats(): {
  totalUnique: number;
  totalPlaces: number;
  totalSections: number;
} {
  return {
    totalUnique: PLACEMENT_PARTNERS.length,
    totalPlaces: getPartnerPlaces().length,
    totalSections: 4,
  };
}

export function getMajorPreviewPartners(limit = 8): PlacementPartner[] {
  return PLACEMENT_PARTNERS.filter((p) => p.sections.includes('major')).slice(0, limit);
}

export function isValidPartnerSection(val: string | null): val is PartnerSectionKey {
  return val === 'major' || val === 'mechanical' || val === 'civil' || val === 'packaging';
}
