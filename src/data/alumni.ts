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
  /** Must match an exact course name in src/data/courses.ts when provided */
  course?: string;
  batchYear?: number;
  currentRole?: string;
  company?: string;
  place?: string;
  /** Filename inside /public/assets/alumni/ or subpath such as 'Sanket s Kumhojkar/Photo.jpeg' */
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
    id: 'sanket-s-kumhojkar',
    name: 'Sanket S. Kumhojkar',
    currentRole: 'Deputy Manager — Engine Design',
    company: 'R&D, Hero MotoCorp Ltd.',
    place: 'Jaipur',
    photo: 'Sanket s Kumhojkar/Photo.jpeg',
    consent: true,
    needsReview: true,
  },
];

const alumniPhotoModules = import.meta.glob(
  '/public/assets/{alumni,alumini}/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'
);

const { relativeMap: ALUMNI_RELATIVE_PHOTO_MAP, basenameMap: ALUMNI_BASENAME_PHOTO_MAP } = (() => {
  const uniquePaths = collectUniquePublicPaths(
    alumniPhotoModules,
    (publicUrl) => /^\/assets\/(?:alumni|alumini)\/(.+)$/i.test(publicUrl),
    'alumni'
  );
  const relativeMap = new Map<string, string>();
  const basenameMap = new Map<string, string>();
  for (const publicUrl of uniquePaths) {
    const match = publicUrl.match(/^\/assets\/(?:alumni|alumini)\/(.+)$/i);
    if (!match) continue;
    const relPath = match[1].toLowerCase();
    relativeMap.set(relPath, publicUrl);
    const filename = relPath.split('/').pop();
    if (filename && !basenameMap.has(filename)) {
      basenameMap.set(filename, publicUrl);
    }
  }
  return { relativeMap, basenameMap };
})();

const KNOWN_COURSE_NAMES = new Set<string>(COURSES.map((c) => c.name));

export function getAlumniInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function resolvePhotoByFilename(photo: string | undefined, alumnusId: string): string | undefined {
  const raw = photo?.trim();
  if (!raw) return undefined;
  const normalized = raw
    .replace(/^\/?assets\/(?:alumni|alumini)\//i, '')
    .replace(/^\/+/, '')
    .toLowerCase();
  if (!normalized) return undefined;

  const found =
    ALUMNI_RELATIVE_PHOTO_MAP.get(normalized) ??
    ALUMNI_BASENAME_PHOTO_MAP.get(normalized.split('/').pop() ?? '');

  if (!found) {
    warnDevOnce(
      'alumni-missing-photo',
      `[alumni] Missing photo "${raw}" in /public/assets/alumni/ for alumnus "${alumnusId}". Showing monogram initials instead.`
    );
    return undefined;
  }
  return found;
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
      course: 'SketchUp with V-Ray',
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
  const resolved: ResolvedAlumnus[] = [];

  for (const entry of ALUMNI) {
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

    if (entry.course && !KNOWN_COURSE_NAMES.has(entry.course)) {
      warnDevOnce(
        'alumni-unknown-course',
        `[alumni] Unknown course "${entry.course}" for alumnus "${cleanId}". Must match an exact course name in courses.ts.`
      );
    }

    const resolvedPhotoSrc = resolvePhotoByFilename(entry.photo, cleanId);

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
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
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
