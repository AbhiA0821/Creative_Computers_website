import { getImageCaption } from './galleryCaptions';

export interface WorkshopPhotoItem {
  src: string;
  alt: string;
  title: string;
  caption?: string;
  cropBottom?: number;
}

export interface PastWorkshopEntry {
  id: string;
  title: string;
  collegeOrOrganization: string;
  place: string;
  date: string;
  topic: string;
  description: string;
  highlights?: string[];
  participants?: number;
  coverImage: string;
  coverCropBottom?: number;
  images: WorkshopPhotoItem[];
  featured: boolean;
  needsReview: boolean;
}

/**
 * HOW TO ADD A NEW WORKSHOP:
 * 1. Create a folder under /public/assets/workshops/<workshop-id>/ (e.g. "college-city-2026").
 * 2. Place cover.jpg (or cover.jpeg / cover.webp) plus numbered photos (01.jpg, 02.jpg, ...).
 *    If no cover.* file is present, the first sorted image in the folder is used as the cover.
 * 3. Add a matching entry below with `id` equal to the folder name, and add 2-line captions
 *    for each photo in /src/data/galleryCaptions.ts.
 */
const workshopAssetModules = import.meta.glob(
  '/public/assets/workshops/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'
);

function getWorkshopFolderAssets(
  folderId: string,
  fallbackTitle: string
): {
  coverImage: string;
  coverCropBottom?: number;
  images: WorkshopPhotoItem[];
} {
  const prefix = `/public/assets/workshops/${folderId}/`;
  const matchingKeys = Object.keys(workshopAssetModules)
    .filter((key) => key.startsWith(prefix))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  let coverSrc = '';
  const extraSrcs: string[] = [];

  for (const key of matchingKeys) {
    const publicUrl = key.replace(/^\/public/, '');
    const fileName = key.slice(prefix.length).toLowerCase();
    if (/^cover\.(jpg|jpeg|png|webp)$/.test(fileName) && !coverSrc) {
      coverSrc = publicUrl;
    } else {
      extraSrcs.push(publicUrl);
    }
  }

  if (!coverSrc && extraSrcs.length > 0) {
    coverSrc = extraSrcs.shift()!;
  }

  const coverMeta = coverSrc ? getImageCaption(coverSrc, fallbackTitle) : undefined;
  const images: WorkshopPhotoItem[] = extraSrcs.map((src) => {
    const meta = getImageCaption(src, fallbackTitle);
    return {
      src,
      alt: meta.alt,
      title: meta.title,
      caption: meta.caption,
      cropBottom: meta.cropBottom,
    };
  });

  return {
    coverImage: coverSrc,
    coverCropBottom: coverMeta?.cropBottom,
    images,
  };
}

function buildEntry(
  entry: Omit<PastWorkshopEntry, 'coverImage' | 'coverCropBottom' | 'images'>
): PastWorkshopEntry {
  const assets = getWorkshopFolderAssets(entry.id, entry.title);
  return {
    ...entry,
    coverImage: assets.coverImage,
    coverCropBottom: assets.coverCropBottom,
    images: assets.images,
  };
}

export function extractWorkshopYear(dateStr: string): number {
  const match = dateStr.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : 0;
}

const RAW_WORKSHOPS: PastWorkshopEntry[] = [
  buildEntry({
    id: 'dkte-ichalkaranji-2025',
    title: 'CAD / CAM & CNC Workshop at DKTE, Ichalkaranji',
    collegeOrOrganization: "DKTE Society's Textile & Engineering Institute",
    place: 'Ichalkaranji',
    date: '2025',
    topic: 'CAD / CAM & CNC',
    description:
      'Creative Computers conducted a hands-on workshop for engineering students at DKTE, Ichalkaranji. The session introduced practical CAD/CAM and CNC concepts and showed how design skills connect to real engineering work.',
    highlights: [
      'Hands-on introduction to CAD/CAM and CNC',
      'Practical design concepts for engineering students',
      'Guidance on skills for training and placement',
    ],
    featured: true,
    needsReview: false,
  }),
  buildEntry({
    id: 'walchand-sangli-2020',
    title: 'SolidWorks Workshop at Walchand College of Engineering, Sangli',
    collegeOrOrganization: 'Walchand College of Engineering',
    place: 'Sangli',
    date: 'March 2020',
    topic: 'SolidWorks',
    description:
      'Creative Computers conducted a SolidWorks workshop at Walchand College of Engineering in Sangli during VISION 2020.',
    featured: true,
    needsReview: true,
  }),
  buildEntry({
    id: 'sit-ichalkaranji-2019',
    title: '3D Max Workshop at Sharad Institute of Technology, Polytechnic',
    collegeOrOrganization: 'Sharad Institute of Technology, Polytechnic',
    place: 'Ichalkaranji',
    date: '2019',
    topic: '3D Max',
    description:
      'Creative Computers conducted a 3D Max workshop in association with Sharad Institute of Technology, Polytechnic in Ichalkaranji in 2019.',
    featured: true,
    needsReview: true,
  }),
  buildEntry({
    id: 'jjmagdum-jaysingpur-2019',
    title: 'CNC / VMC Workshop at J. J. Magdum College of Engineering',
    collegeOrOrganization: 'J. J. Magdum College of Engineering',
    place: 'Jaysingpur',
    date: '2019',
    topic: 'CNC / VMC',
    description:
      'Creative Computers conducted a CNC / VMC workshop for students at J. J. Magdum College of Engineering in Jaysingpur in 2019.',
    featured: true,
    needsReview: true,
  }),
];

/** All conducted workshops sorted newest year first. */
export const PAST_WORKSHOPS: PastWorkshopEntry[] = [...RAW_WORKSHOPS].sort(
  (a, b) => extractWorkshopYear(b.date) - extractWorkshopYear(a.date)
);

export function getWorkshopFilterOptions(
  entries: PastWorkshopEntry[] = PAST_WORKSHOPS
): { years: string[]; topics: string[] } {
  const yearSet = new Set<number>();
  const topicSet = new Set<string>();

  for (const ws of entries) {
    const yr = extractWorkshopYear(ws.date);
    if (yr > 0) yearSet.add(yr);
    if (ws.topic.trim()) topicSet.add(ws.topic.trim());
  }

  return {
    years: Array.from(yearSet)
      .sort((a, b) => b - a)
      .map(String),
    topics: Array.from(topicSet).sort((a, b) => a.localeCompare(b)),
  };
}

export function getWorkshopById(id: string | undefined): PastWorkshopEntry | undefined {
  if (!id) return undefined;
  return PAST_WORKSHOPS.find((w) => w.id === id);
}

export function getWorkshopsSummaryCounts(): { workshopCount: number; collegeCount: number } {
  const colleges = new Set(PAST_WORKSHOPS.map((w) => w.collegeOrOrganization.trim().toLowerCase()));
  return {
    workshopCount: PAST_WORKSHOPS.length,
    collegeCount: colleges.size,
  };
}
