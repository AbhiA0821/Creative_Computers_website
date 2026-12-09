import { GALLERY_CAPTIONS, getImageCaption } from './galleryCaptions';

export type GallerySectionKey = 'visit' | 'practicals' | 'company';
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
}

export interface GalleryTabConfig {
  key: GalleryTabKey;
  label: string;
  count: number;
}

const SECTION_ORDER: readonly GallerySectionKey[] = ['visit', 'practicals', 'company'];

function capitalizeLabel(folder: string): string {
  if (!folder) return '';
  return folder.charAt(0).toUpperCase() + folder.slice(1).toLowerCase();
}

/**
 * Auto-discovers gallery photos placed inside /public/assets/gallery/{company,practicals,visit}/.
 * To add a photo, drop it into one of those three folders and add a caption in galleryCaptions.ts.
 */
const galleryAssetModules = import.meta.glob(
  '/public/assets/gallery/{company,practicals,visit}/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'
);

function buildGalleryItems(): GalleryItem[] {
  const keys = Object.keys(galleryAssetModules).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  const items: GalleryItem[] = [];

  for (const key of keys) {
    const publicUrl = key.replace(/^\/public/, '');
    const match = publicUrl.match(/^\/assets\/gallery\/(company|practicals|visit)\/([^/]+)$/);
    if (!match) continue;

    const section = match[1] as GallerySectionKey;
    const filename = match[2];
    const categoryLabel = capitalizeLabel(section);
    const meta = getImageCaption(publicUrl, `${categoryLabel} — ${filename}`);

    items.push({
      id: `gal-${section}-${filename}`,
      title: meta.title,
      section,
      categoryLabel,
      src: publicUrl,
      alt: meta.alt,
      caption: meta.caption,
      cropBottom: meta.cropBottom,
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
      label: capitalizeLabel(section),
      count: GALLERY_ITEMS.filter((item) => item.section === section).length,
    })),
  ];
}

export function isValidGallerySection(val: string | null): val is GallerySectionKey {
  return val === 'visit' || val === 'practicals' || val === 'company';
}

export { GALLERY_CAPTIONS };
