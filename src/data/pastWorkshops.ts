import { getImageCaption } from './galleryCaptions';
import { collectUniquePublicPaths, normalizePublicAssetPath, warnDevOnce } from '@/utils/assetRegistry';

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
  const prefix = `/assets/workshops/${folderId}/`;
  const matchingUrls = collectUniquePublicPaths(
    workshopAssetModules,
    (publicUrl) => publicUrl.startsWith(prefix),
    `workshop:${folderId}`
  );

  let coverSrc = '';
  const extraSrcs: string[] = [];

  for (const publicUrl of matchingUrls) {
    const fileName = publicUrl.slice(prefix.length).toLowerCase();
    if (/^cover\.(jpg|jpeg|png|webp)$/.test(fileName) && !coverSrc) {
      coverSrc = publicUrl;
    } else if (!extraSrcs.includes(publicUrl) && publicUrl !== coverSrc) {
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
    title: 'CAD / CAM Workshop at DKTE, Ichalkaranji',
    collegeOrOrganization: "DKTE Society's Textile & Engineering Institute",
    place: 'Ichalkaranji',
    date: '2025',
    topic: 'CAD / CAM',
    description:
      'Creative Computers conducted a hands-on workshop for engineering students at DKTE, Ichalkaranji. The session introduced practical CAD/CAM concepts and showed how design skills connect to real engineering work.',
    highlights: [
      'Hands-on introduction to CAD/CAM',
      'Practical design concepts for engineering students',
      'Guidance on skills for training and placement',
    ],
    featured: true,
    needsReview: false,
  }),
  buildEntry({
    id: 'sanjayghodawat-atigrah-2023',
    title: 'Training Workshop at Sanjay Ghodawat University, Atigrah',
    collegeOrOrganization: 'Sanjay Ghodawat University',
    place: 'Atigrah',
    date: '2023',
    topic: 'Training Workshop',
    description:
      'Creative Computers conducted a technical training workshop for engineering learners at Sanjay Ghodawat University, Atigrah in 2023.',
    featured: true,
    needsReview: true,
  }),
  buildEntry({
    id: 'own-cnc-2023',
    title: 'CNC Training Workshop by Creative Computers (2023)',
    collegeOrOrganization: 'Creative Computers',
    place: 'Ichalkaranji',
    date: '2023',
    topic: 'CNC Training Workshop',
    description:
      'Creative Computers conducted a practical CNC training workshop combining classroom theory with machine-side sessions in 2023.',
    featured: true,
    needsReview: true,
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
  buildEntry({
    id: 'Entrepreneurship Development and Guidence Program -2015-16',
    title: 'Entrepreneurship Development and Guidance Training Programme (2015–16)',
    collegeOrOrganization: 'District Industries Centre, Kolhapur',
    place: 'Kolhapur',
    date: '2015–16',
    topic: 'Entrepreneurship Development',
    description:
      'Entrepreneurship Development and Guidance Training Programme under the Special Component Scheme (2015–16), organised by the District Industries Centre, Kolhapur.',
    highlights: [
      'Special Component Scheme (2015–16)',
      'Organised by the District Industries Centre, Kolhapur',
      'Technical & entrepreneurship guidance on CAD/CAM and CNC/VMC',
    ],
    featured: true,
    needsReview: false,
  }),
  buildEntry({
    id: 'ichalkaranhi-eng-ssociation',
    title: 'Training Workshop at Ichalkaranji Engineering Association',
    collegeOrOrganization: 'Ichalkaranji Engineering Association',
    place: 'Ichalkaranji',
    date: '',
    topic: 'Training Workshop',
    description:
      'Creative Computers conducted a technical training workshop for engineering students at Ichalkaranji Engineering Association in Ichalkaranji.',
    featured: true,
    needsReview: true,
  }),
];

/** All conducted workshops sorted newest year first (undated entries appear last). */
export const PAST_WORKSHOPS: PastWorkshopEntry[] = [...RAW_WORKSHOPS].sort(
  (a, b) => extractWorkshopYear(b.date) - extractWorkshopYear(a.date)
);

if (import.meta.env.DEV) {
  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();

  for (const ws of PAST_WORKSHOPS) {
    if (seenIds.has(ws.id)) {
      warnDevOnce('dup-workshop-id', `[pastWorkshops] Duplicate workshop id: ${ws.id}`);
    }
    seenIds.add(ws.id);

    const allSrcs = [ws.coverImage, ...ws.images.map((img) => img.src)].filter(Boolean);
    for (const src of allSrcs) {
      if (seenPaths.has(src)) {
        warnDevOnce('dup-workshop-img', `[pastWorkshops] Duplicate workshop image path: ${src}`);
      }
      seenPaths.add(src);
    }
  }

  const diskFolders = new Set<string>();
  for (const key of Object.keys(workshopAssetModules)) {
    const publicUrl = normalizePublicAssetPath(key);
    const match = publicUrl.match(/^\/assets\/workshops\/([^/]+)\//);
    if (match) diskFolders.add(match[1]);
  }
  for (const folderId of diskFolders) {
    if (!seenIds.has(folderId)) {
      warnDevOnce(
        'missing-workshop-entry',
        `[pastWorkshops] Folder "${folderId}" has images on disk but no entry in PAST_WORKSHOPS.`
      );
    }
  }
}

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
