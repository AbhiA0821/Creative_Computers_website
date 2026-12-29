import { GALLERY_CAPTIONS, getImageCaption } from './galleryCaptions';
import { collectUniquePublicPaths } from '@/utils/assetRegistry';

export type GallerySectionKey = 'visit' | 'practicals' | 'company' | 'awards';
export type GalleryTabKey = 'all' | GallerySectionKey;

export interface GalleryItem {
  id: string;
  title: string;
  section: GallerySectionKey;
  categoryLabel: string;
  src: string;
  alt: string;
  caption: string;
  cropBottom?: number;
  maxZoom?: number;
}

export interface GalleryTabConfig {
  key: GalleryTabKey;
  label: string;
  count: number;
}

const SECTION_ORDER: readonly GallerySectionKey[] = ['visit', 'practicals', 'company', 'awards'];

const SECTION_LABELS: Record<GallerySectionKey, string> = {
  visit: 'Visit',
  practicals: 'Practicals',
  company: 'Company',
  awards: 'Awards',
};

/**
 * Auto-discovers gallery photos placed inside
 * /public/assets/gallery/{company,practicals,visit,certifications}/.
 * To add a photo or certificate, drop it into the matching folder and add a 2-line caption in galleryCaptions.ts.
 */
const galleryAssetModules = import.meta.glob(
  '/public/assets/gallery/{company,practicals,visit,certifications,Certifications}/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'
);

function buildGalleryItems(): GalleryItem[] {
  const uniqueUrls = collectUniquePublicPaths(
    galleryAssetModules,
    (publicUrl) =>
      /^\/assets\/gallery\/(company|practicals|visit|certifications)\/([^/]+)$/i.test(publicUrl),
    'gallery'
  );

  const items: GalleryItem[] = [];
  let awardIndex = 0;

  for (const publicUrl of uniqueUrls) {
    const match = publicUrl.match(
      /^\/assets\/gallery\/(company|practicals|visit|certifications)\/([^/]+)$/i
    );
    if (!match) continue;

    const rawFolder = match[1].toLowerCase();
    const section: GallerySectionKey =
      rawFolder === 'certifications' ? 'awards' : (rawFolder as GallerySectionKey);
    const filename = match[2];
    const categoryLabel = SECTION_LABELS[section];

    if (section === 'awards') {
      awardIndex += 1;
    }

    const fallbackTitle =
      section === 'awards'
        ? `Award / Certificate ${String(awardIndex).padStart(2, '0')}`
        : `${categoryLabel} — ${filename}`;
    const fallbackCaption =
      section === 'awards'
        ? 'Certificate of appreciation awarded to Rajeevvo .B. Kage.\nArchived in Creative Computers certifications collection.'
        : undefined;

    const meta = getImageCaption(publicUrl, fallbackTitle, fallbackCaption);

    items.push({
      id: `gal-${section}-${filename}`,
      title: meta.title,
      section,
      categoryLabel,
      src: publicUrl,
      alt: meta.alt,
      caption: meta.caption,
      cropBottom: meta.cropBottom,
      maxZoom: section === 'awards' ? 4 : undefined,
    });
  }

  return items;
}

export const GALLERY_ITEMS: GalleryItem[] = buildGalleryItems();

export function getGalleryTabs(): GalleryTabConfig[] {
  return [
    { key: 'all', label: 'All', count: GALLERY_ITEMS.length },
    ...SECTION_ORDER.map((section) => ({
      key: section,
      label: SECTION_LABELS[section],
      count: GALLERY_ITEMS.filter((item) => item.section === section).length,
    })),
  ];
}

export function isValidGallerySection(val: string | null): val is GallerySectionKey {
  return val === 'visit' || val === 'practicals' || val === 'company' || val === 'awards';
}

export { GALLERY_CAPTIONS };
