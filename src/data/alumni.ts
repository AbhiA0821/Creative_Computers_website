import { COURSES } from './courses';
import { collectUniquePublicPaths, warnDevOnce } from '@/utils/assetRegistry';

/**
 * Alumni Data — Creative Computers
 * ---------------------------------
 * Add only people who gave permission. Set consent to true. Photos go in /public/assets/alumni/ as lowercase-hyphen names, for example firstname-lastname.jpg (about 600x750, under 150 KB).
 *
 * `course` (when known) must match an exact course `name` from `src/data/courses.ts`.
 */

export interface AlumniEntry {
  id: string;
  name: string;
  /** Optional folder name under /public/assets/alumni/ or /public/assets/alumini/ for Info.txt matching */
  folder?: string;
  /** Must match an exact course name in src/data/courses.ts when provided */
  course?: string;
  batchYear?: number;
  currentRole?: string;
  company?: string;
  place?: string;
  /** Filename inside /public/assets/alumni/ or subpath such as 'Sanket s Kumbhojkar/Photo.jpeg' */
  photo?: string;
  quote?: string;
  linkedin?: string;
  consent: boolean;
  needsReview?: boolean;
}

export interface ResolvedAlumnus extends AlumniEntry {
  resolvedPhotoSrc?: string;
  initials: string;
  isDemo?: boolean;
}

/**
 * Add only people who gave permission. Set consent to true. Photos go in /public/assets/alumni/ as lowercase-hyphen names, for example firstname-lastname.jpg (about 600x750, under 150 KB).
 *
 * Or create a folder under /public/assets/alumni/<Person Name>/ containing a photo and an `Info.txt` file
 * with one `Key: value` per line (Name, Role, Company, Place, Course, Batch, Quote, LinkedIn, Consent).
 *
 * Template — uncomment and fill in verified details to add an alumnus:
 * {
 *   id: 'firstname-lastname-2024',
 *   name: 'Firstname Lastname',
 *   course: 'CAD Mechanical Design',
 *   batchYear: 2024,
 *   currentRole: 'CAD Design Engineer',
 *   company: 'Company Name',
 *   place: 'Ichalkaranji',
 *   photo: 'firstname-lastname.jpg',
 *   quote: 'Short verified feedback in their own words.',
 *   linkedin: 'https://www.linkedin.com/in/example-profile',
 *   consent: true,
 *   needsReview: false,
 * },
 */
export const ALUMNI: AlumniEntry[] = [
  {
    id: 'sanket-s-kumbhojkar',
    folder: 'Sanket s Kumbhojkar',
    name: 'Sanket S. Kumbhojkar',
    currentRole: 'Deputy Manager — Engine Design',
    company: 'R&D, Hero MotoCorp Ltd.',
    place: 'Jaipur',
    photo: 'Sanket s Kumbhojkar/Photo.jpeg',
    consent: true,
    needsReview: true,
  },
  {
    id: 'yashraj-b-deshmuk',
    folder: 'Yashraj B Deshmuk',
    name: 'Yashraj B Deshmuk',
    consent: true,
    needsReview: true,
  },
  {
    id: 'mansi-m-parit',
    folder: 'Mansi M Parit',
    name: 'Mansi M Parit',
    currentRole: 'Team Leader',
    company: 'San Mud Technologies (MNC)',
    place: 'Shahapur',
    consent: true,
    needsReview: true,
  },
  {
    id: 'bhuvan-d-ganthade',
    folder: 'Bhuvan D Ganthade',
    name: 'Bhuvan D Ganthade',
    currentRole: 'Civil Engineering & Survey',
    company: 'Alada Solutions Pvt. Ltd.',
    place: 'Pune',
    consent: true,
    needsReview: true,
  },
  {
    id: 'swati-suresh-nooli',
    folder: 'Swati Suresh Nooli',
    name: 'Swati Suresh Nooli',
    currentRole: 'Head of Department (HOD) in Civil Engineering Department',
    company: "VSM's SRK Polytechnic",
    place: 'Nipani',
    consent: true,
    needsReview: true,
  },
  {
    id: 'shrenik-r-kagwade',
    folder: 'Shrenik R Kagwade',
    name: 'Shrenik R Kagwade',
    currentRole: 'CEO',
    company: 'Pruthvi Precision Works',
    place: 'Hatkanangale',
    consent: true,
    needsReview: true,
  },
  {
    id: 'abhay-vijay-khanjire',
    folder: 'Abhay Vijay Khanjire',
    name: 'Abhay Vijay Khanjire',
    currentRole: 'CEO',
    company: 'TriAxis Engineering',
    place: 'Kabnur',
    consent: true,
    needsReview: true,
  },
  {
    id: 'praveen-bellanki',
    folder: 'Praveen Bellanki',
    name: 'Praveen Bellanki',
    currentRole: 'Production Manager',
    company: 'GRI India Private Limited',
    place: 'Majale, Hatkanangale',
    consent: true,
    needsReview: true,
  },
  {
    id: 'abhinav-s-thorat',
    folder: 'Abhinav S Thorat',
    name: 'Abhinav S Thorat',
    currentRole: 'Business Development Manager',
    company: 'Nakshatra Sales & Services',
    place: 'Pune',
    consent: true,
    needsReview: true,
  },
  {
    id: 'akshyay-p-kurkute',
    folder: 'Akshyay P Kurkute',
    name: 'Akshyay P Kurkute',
    currentRole: 'Director',
    company: 'Mechanomics Private Limited',
    place: 'Ichalkaranji',
    consent: true,
    needsReview: true,
  },
  {
    id: 'rahul-rajendra-badiger',
    folder: 'Rahul Rajendra Badiger',
    name: 'Rahul Rajendra Badiger',
    currentRole: 'System Engineer',
    company: 'Infosys',
    place: 'Hinjewadi (Pune)',
    consent: true,
    needsReview: true,
  },
  {
    id: 'sweta-shirgave',
    folder: 'Sweta Shirgave',
    name: 'Sweta Shirgave',
    currentRole: 'Junior Manager',
    company: 'Tata Cummins',
    place: 'Phaltan',
    consent: true,
    needsReview: true,
  },
  {
    id: 'vishal-d-girmal',
    folder: 'Vishal D Girmal',
    name: 'Vishal D Girmal',
    currentRole: 'Java Selenium (Automation Testing) and AI Consultant',
    company: 'Shree Institute and Technology',
    place: 'Ichalkaranji',
    consent: true,
    needsReview: true,
  },
  {
    id: 'vinayak-kuber-khot',
    folder: 'Vinayak Kuber Khot',
    name: 'Vinayak Kuber Khot',
    currentRole: 'Craft Instructor (Machinist)',
    company: 'Government Industrial Training Institute',
    place: 'Sangli',
    consent: true,
    needsReview: true,
  },
  {
    id: 'sagar-khot',
    folder: 'Sagar Khot',
    name: 'Sagar Khot',
    currentRole: 'Plant Head',
    company: 'Shri Padmavati Auto Components',
    place: 'Korochi',
    consent: true,
    needsReview: true,
  },
];

const alumniPhotoModules = import.meta.glob(
  '/public/assets/{alumni,alumini}/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'
);

const alumniInfoModules = import.meta.glob(
  '/public/assets/{alumni,alumini}/**/*.txt',
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

const {
  relativeMap: ALUMNI_RELATIVE_PHOTO_MAP,
  basenameMap: ALUMNI_BASENAME_PHOTO_MAP,
  folderMap: ALUMNI_FOLDER_PHOTO_MAP,
} = (() => {
  const uniquePaths = collectUniquePublicPaths(
    alumniPhotoModules,
    (publicUrl) => /^\/assets\/(?:alumni|alumini)\/(.+)$/i.test(publicUrl),
    'alumni'
  );
  const relativeMap = new Map<string, string>();
  const basenameMap = new Map<string, string>();
  const folderMap = new Map<string, string>();
  for (const publicUrl of uniquePaths) {
    const match = publicUrl.match(/^\/assets\/(?:alumni|alumini)\/(.+)$/i);
    if (!match) continue;
    const relPath = match[1].toLowerCase();
    relativeMap.set(relPath, publicUrl);
    const parts = relPath.split('/');
    if (parts.length > 1) {
      const folderKey = parts[0];
      if (!folderMap.has(folderKey)) {
        folderMap.set(folderKey, publicUrl);
      }
    }
    const filename = parts[parts.length - 1];
    if (filename && !basenameMap.has(filename)) {
      basenameMap.set(filename, publicUrl);
    }
  }
  return { relativeMap, basenameMap, folderMap };
})();

const KNOWN_COURSE_NAMES = new Set<string>(COURSES.map((c) => c.name));

function toAlumniSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseStructuredInfoTxt(rawText: string, folderName: string): AlumniEntry | null {
  const fields = new Map<string, string>();

  for (const line of rawText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z][A-Za-z\s_-]*?)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].trim().toLowerCase().replace(/[\s_-]+/g, '');
    const value = match[2].trim();
    if (
      key === 'name' ||
      key === 'role' ||
      key === 'currentrole' ||
      key === 'company' ||
      key === 'place' ||
      key === 'course' ||
      key === 'batch' ||
      key === 'batchyear' ||
      key === 'quote' ||
      key === 'linkedin' ||
      key === 'consent' ||
      key === 'photo'
    ) {
      fields.set(key, value);
    }
  }

  // Ignore unformatted notes (e.g. plain multi-line text without Key: value format)
  if (!fields.has('name') && !fields.has('consent')) {
    return null;
  }

  const clean = (k: string): string | undefined => {
    const val = fields.get(k)?.trim();
    return val ? val : undefined;
  };

  const name = clean('name') ?? folderName.trim();
  if (!name) return null;

  const batchStr = clean('batch') ?? clean('batchyear');
  const parsedBatch = batchStr && /^\d{4}$/.test(batchStr) ? Number(batchStr) : undefined;
  const consentVal = (clean('consent') ?? '').toLowerCase();

  return {
    id: toAlumniSlug(folderName),
    folder: folderName,
    name,
    currentRole: clean('role') ?? clean('currentrole'),
    company: clean('company'),
    place: clean('place'),
    course: clean('course'),
    batchYear: parsedBatch,
    quote: clean('quote'),
    linkedin: clean('linkedin'),
    photo: clean('photo'),
    consent: consentVal === 'true',
    needsReview: true,
  };
}

function getFolderInfoEntries(): Map<string, AlumniEntry> {
  const folderEntries = new Map<string, AlumniEntry>();
  const sortedKeys = Object.keys(alumniInfoModules).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  for (const key of sortedKeys) {
    const normalized = key.replace(/^\/public/, '');
    const match = normalized.match(/^\/assets\/(?:alumni|alumini)\/([^/]+)\/info\.txt$/i);
    if (!match) continue;

    const folderName = match[1];
    const folderKey = folderName.trim().toLowerCase();
    if (folderEntries.has(folderKey)) continue;

    const parsed = parseStructuredInfoTxt(alumniInfoModules[key] ?? '', folderName);
    if (parsed) {
      folderEntries.set(folderKey, parsed);
    }
  }

  return folderEntries;
}

export function getAlumniInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function resolveAlumnusPhoto(entry: AlumniEntry, cleanId: string): string | undefined {
  const raw = entry.photo?.trim();
  if (raw) {
    const normalized = raw
      .replace(/^\/?assets\/(?:alumni|alumini)\//i, '')
      .replace(/^\/+/, '')
      .toLowerCase();
    if (normalized) {
      const found =
        ALUMNI_RELATIVE_PHOTO_MAP.get(normalized) ??
        ALUMNI_BASENAME_PHOTO_MAP.get(normalized.split('/').pop() ?? '');
      if (found) return found;
      if (entry.consent) {
        warnDevOnce(
          `alumni-missing-photo:${cleanId}`,
          `[alumni] Missing photo "${raw}" in /public/assets/alumni/ for alumnus "${cleanId}". Showing monogram initials instead.`
        );
      }
      return undefined;
    }
  }

  const folderKey = entry.folder?.trim().toLowerCase();
  if (folderKey) {
    const folderPhoto = ALUMNI_FOLDER_PHOTO_MAP.get(folderKey);
    if (folderPhoto) return folderPhoto;
    if (entry.consent) {
      warnDevOnce(
        `alumni-missing-folder-photo:${cleanId}`,
        `[alumni] No photo file found in folder "${entry.folder}" for "${entry.name}". Showing monogram initials instead.`
      );
    }
  }

  return undefined;
}

function getDevDemoAlumni(): ResolvedAlumnus[] {
  if (!import.meta.env.DEV) return [];
  const demoEntries: AlumniEntry[] = [
    {
      id: 'sample-alumnus-1',
      name: 'Sample Alumnus 1',
      course: 'CAD Mechanical Design',
      batchYear: 2025,
      currentRole: 'Sample CAD Engineer',
      company: 'Sample Engineering Works',
      place: 'Sample City',
      quote: 'Sample testimonial text showing how an alumnus quote renders inside the details window.',
      linkedin: 'https://www.linkedin.com',
      consent: true,
    },
    {
      id: 'sample-alumnus-2',
      name: 'Sample Alumnus 2',
      course: 'CNC / VMC / HMC Programming & Operation',
      batchYear: 2025,
      currentRole: 'Sample CNC Programmer',
      company: 'Sample Precision Machining',
      place: 'Sample Industrial Area',
      quote: 'Sample quote highlighting hands-on workshop sessions for layout preview.',
      consent: true,
    },
    {
      id: 'sample-alumnus-3',
      name: 'Sample Alumnus 3',
      course: 'CAD Civil & Architecture Design',
      batchYear: 2024,
      currentRole: 'Sample Drafting Associate',
      company: 'Sample Design Studio',
      place: 'Sample Town',
      linkedin: 'https://www.linkedin.com',
      consent: true,
    },
    {
      id: 'sample-alumnus-4',
      name: 'Sample Alumnus 4',
      course: 'CAM Programming',
      batchYear: 2024,
      currentRole: 'Sample CAM Specialist',
      company: 'Sample Tooling Pvt. Ltd.',
      consent: true,
    },
    {
      id: 'sample-alumnus-5',
      name: 'Sample Alumnus 5',
      course: 'CAD Civil & Architecture Design',
      batchYear: 2023,
      company: 'Sample Visualization Lab',
      place: 'Sample City',
      quote: 'Sample quote preview without a LinkedIn link to verify optional button hiding.',
      consent: true,
    },
    {
      id: 'sample-alumnus-6',
      name: 'Sample Alumnus 6',
      course: 'AI-assisted design and smart manufacturing',
      batchYear: 2022,
      place: 'Sample City',
      consent: true,
    },
  ];

  return demoEntries.map((entry) => ({
    ...entry,
    initials: getAlumniInitials(entry.name),
    isDemo: true,
  }));
}

export function getVisibleAlumni(options?: { demo?: boolean }): ResolvedAlumnus[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const resolved: ResolvedAlumnus[] = [];

  const folderEntries = getFolderInfoEntries();
  const consumedFolders = new Set<string>();
  const combinedEntries: AlumniEntry[] = [];

  for (const staticEntry of ALUMNI) {
    const folderKey = staticEntry.folder?.trim().toLowerCase();
    const override = folderKey ? folderEntries.get(folderKey) : undefined;
    if (override && folderKey) {
      consumedFolders.add(folderKey);
      combinedEntries.push({
        ...staticEntry,
        ...override,
        id: staticEntry.id.trim() || override.id,
        photo: override.photo ?? staticEntry.photo,
      });
    } else {
      combinedEntries.push(staticEntry);
    }
  }

  for (const [folderKey, folderEntry] of folderEntries.entries()) {
    if (!consumedFolders.has(folderKey)) {
      combinedEntries.push(folderEntry);
    }
  }

  for (const entry of combinedEntries) {
    const cleanId = entry.id.trim();
    if (!cleanId) {
      warnDevOnce('alumni-empty-id', '[alumni] Entry with empty id ignored.');
      continue;
    }

    if (seenIds.has(cleanId)) {
      warnDevOnce(
        'alumni-duplicate-id',
        `[alumni] Duplicate alumnus id "${cleanId}" ignored.`
      );
      continue;
    }
    seenIds.add(cleanId);

    const normalizedName = entry.name.trim().toLowerCase();
    if (normalizedName && seenNames.has(normalizedName)) {
      warnDevOnce(
        `alumni-duplicate-person:${cleanId}`,
        `[alumni] Duplicate alumnus "${entry.name}" (${cleanId}) ignored.`
      );
      continue;
    }
    if (normalizedName) seenNames.add(normalizedName);

    if (entry.course && !KNOWN_COURSE_NAMES.has(entry.course)) {
      warnDevOnce(
        `alumni-unknown-course:${cleanId}`,
        `[alumni] Unknown course "${entry.course}" for alumnus "${cleanId}". Must match an exact course name in courses.ts.`
      );
    }

    const resolvedPhotoSrc = resolveAlumnusPhoto(entry, cleanId);

    if (entry.consent !== true) {
      continue;
    }

    resolved.push({
      ...entry,
      id: cleanId,
      resolvedPhotoSrc,
      initials: getAlumniInitials(entry.name),
    });
  }

  if (import.meta.env.DEV && options?.demo) {
    for (const demoItem of getDevDemoAlumni()) {
      if (!seenIds.has(demoItem.id)) {
        seenIds.add(demoItem.id);
        resolved.push(demoItem);
      }
    }
  }

  return resolved.sort((a, b) => {
    const yearDiff = (b.batchYear ?? 0) - (a.batchYear ?? 0);
    if (yearDiff !== 0) return yearDiff;
    return 0;
  });
}

export function getAlumniStats(entries: ResolvedAlumnus[]) {
  const courses = new Set<string>();
  const batchYears = new Set<number>();

  for (const entry of entries) {
    if (entry.course?.trim()) courses.add(entry.course);
    if (typeof entry.batchYear === 'number' && Number.isFinite(entry.batchYear)) {
      batchYears.add(entry.batchYear);
    }
  }

  return {
    alumniCount: entries.length,
    coursesCount: courses.size,
    batchYearsCount: batchYears.size,
    coursesList: Array.from(courses).sort((a, b) => a.localeCompare(b)),
    batchYearsList: Array.from(batchYears).sort((a, b) => b - a),
  };
}
