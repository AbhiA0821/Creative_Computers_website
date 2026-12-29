import { FOUNDED_YEAR, getYearsOfExperience } from '@/config/siteConfig';
import { getImageCaption } from './galleryCaptions';
import { warnDevOnce } from '@/utils/assetRegistry';

export interface CeoStatItem {
  id: 'industry' | 'institute' | 'founded';
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface CeoTimelineItem {
  period: string;
  title: string;
  detail: string;
}

export interface CeoPhotoItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
  cropBottom?: number;
}

export interface CeoProfile {
  name: string;
  location: string;
  title: string;
  membership: string;
  shortMembershipBadge: string;
  monogram: string;
  portrait: string;
  portraitFilename: string;
  portraitWidth: number;
  portraitHeight: number;
  portraitAvailable: boolean;
  photos: CeoPhotoItem[];
  stats: CeoStatItem[];
  intro: string;
  timeline: CeoTimelineItem[];
  highlights: string[];
  domainsLabel: string;
  domains: string[];
  educationAlumni: string;
  needsReview: boolean;
}

/**
 * Eagerly resolves all CEO images as Vite-hashed asset URLs so updated portrait
 * files always bust browser caches automatically without hardcoded paths.
 */
const ceoAssetUrlModules = import.meta.glob<string>(
  '/public/assets/about/ceo/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, query: '?url', import: 'default' }
);

const sortedCeoEntries = Object.entries(ceoAssetUrlModules).sort(([a], [b]) =>
  a.localeCompare(b, undefined, { numeric: true })
);

const namedPortraitEntry = sortedCeoEntries.find(([key]) =>
  /\/raju-kage-portrait\.(jpg|jpeg|png|webp)$/i.test(key)
);

const chosenPortraitEntry =
  namedPortraitEntry ??
  (sortedCeoEntries.length > 0 ? sortedCeoEntries[sortedCeoEntries.length - 1] : undefined);

const chosenPortraitKey = chosenPortraitEntry?.[0] ?? '';
const chosenPortraitUrl = chosenPortraitEntry?.[1] ?? '';
const chosenPortraitFilename = chosenPortraitKey.split('/').pop() ?? '';

if (import.meta.env.DEV && !chosenPortraitUrl) {
  warnDevOnce(
    'missing-ceo-portrait',
    '[ceoProfile] No CEO portrait found in /public/assets/about/ceo/. Falling back to RK monogram.'
  );
}

const seenExtraUrls = new Set<string>();
const extraCeoPhotos: CeoPhotoItem[] = sortedCeoEntries
  .filter(([key, resolvedUrl]) => {
    if (key === chosenPortraitKey) return false;
    if (!resolvedUrl || resolvedUrl === chosenPortraitUrl) return false;
    if (seenExtraUrls.has(resolvedUrl)) {
      warnDevOnce('dup-ceo-photo', `[ceoProfile] Duplicate CEO photo ignored: ${resolvedUrl}`);
      return false;
    }
    seenExtraUrls.add(resolvedUrl);
    return true;
  })
  .map(([key, resolvedUrl], idx) => {
    const captionLookupPath = key.replace(/^\/public/, '');
    const meta = getImageCaption(
      captionLookupPath,
      `Leadership Moment ${String(idx + 1).padStart(2, '0')}`,
      'Leadership and technical session moment with Creative Computers.\nCaptured during industrial training or academic engagement.'
    );
    return {
      id: `ceo-photo-${idx}`,
      src: resolvedUrl,
      title: meta.title,
      caption: meta.caption,
      alt: meta.alt,
      cropBottom: meta.cropBottom,
    };
  });

export function getCeoProfile(): CeoProfile {
  const years = getYearsOfExperience();

  return {
    name: 'Rajeevvo .B. Kage',
    location: 'Ichalkaranji',
    title: 'CEO, Creative Computers',
    membership: 'Member of Ichalkaranji Engineering Association (IEA)',
    shortMembershipBadge: 'IEA Member',
    monogram: 'RK',
    portrait: chosenPortraitUrl,
    portraitFilename: chosenPortraitFilename,
    portraitWidth: 1055,
    portraitHeight: 1490,
    portraitAvailable: Boolean(chosenPortraitUrl),
    photos: extraCeoPhotos,
    stats: [
      {
        id: 'industry',
        target: 30,
        suffix: '+',
        label: 'Years of Industrial Experience',
      },
      {
        id: 'institute',
        target: years,
        suffix: '+',
        label: 'Years of Creative Computers',
      },
      {
        id: 'founded',
        target: FOUNDED_YEAR,
        prefix: 'Since ',
        label: 'Founded in Ichalkaranji',
      },
    ],
    intro: `Rajeevvo .B. Kage is the CEO of Creative Computers and a Member of the Ichalkaranji Engineering Association (IEA), bringing 30+ years of Industrial Experience alongside ${years}+ years leading the Institute since ${FOUNDED_YEAR}. A Mechanical Engineering graduate from K.L.E. Chikodi who served as Design Engineer at Krystal Elmech, Ichalkaranji and studied Import & Export Management at I.I.I.T. Bangalore, he specializes in industrial CNC/VMC consultancy, corporate training, and student placement.`,
    timeline: [
      {
        period: '1992',
        title: 'Diploma in Mechanical Engineering',
        detail: 'K.L.E. Chikodi',
      },
      {
        period: 'Until 1999',
        title: 'Design Engineer',
        detail: 'Krystal Elmech, Ichalkaranji',
      },
      {
        period: '1999',
        title: 'Started Creative Computers',
        detail: 'Founded the technical training institute',
      },
      {
        period: 'Later',
        title: 'Import & Export Management',
        detail: 'I.I.I.T. Bangalore',
      },
    ],
    highlights: [
      'Industrial consultant in CNC / VMC / HMC and CAD / CAM / CAE',
      'Expert in corporate training for Industries and Engineering colleges',
      'Placement services for every student',
      'Former Director, Giants International Group, Kabnoor',
      'Member, Ichalkaranji Engineering Association',
    ],
    domainsLabel: 'Training and Placement Support in the Fields of',
    domains: ['Mechanical', 'Civil', 'Electrical', 'Textile', 'Architecture & Interior'],
    educationAlumni: 'K.L.E. Chikodi',
    needsReview: true,
  };
}
