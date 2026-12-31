import { warnDevOnce } from '@/utils/assetRegistry';

export interface HomeBannerSlide {
  id: string;
  order: number;
  image: string;
  mobileImage?: string;
  alt: string;
  href?: string;
}

/**
 * Optional metadata overrides keyed by slide number (1..5).
 * Edit `alt` or add an internal path (e.g. '/courses') or external URL for `href`.
 */
export const HOME_BANNER_OVERRIDES: Partial<
  Record<number, { alt?: string; href?: string }>
> = {
  1: {
    alt: 'Creative Computers, Ichalkaranji — CNC, VMC, HMC, CAD/CAM, Mechanical, AI and Automation, and Robotics training banner',
  },
  2: {
    alt: 'Creative Computers, Ichalkaranji — Build your career in design and technology with CAD/CAM, Mechanical, and Robotics courses',
  },
  3: {
    alt: 'Creative Computers, Ichalkaranji — CNC, VMC, HMC job-ready training with hands-on practice and placement support',
  },
  4: {
    alt: 'Creative Computers, Ichalkaranji — AI Design and Technology courses at Mahasatta Chowk, Ichalkaranji',
  },
};

export const EXPECTED_HOME_BANNER_COUNT = 5;
export const MAX_HOME_BANNER_BYTES = 300 * 1024;
export const TARGET_HOME_BANNER_RATIO = 3;
export const MAX_HOME_BANNER_RATIO_DELTA = 0.75;

const homeBannerModules = import.meta.glob(
  '/public/assets/add/*.{webp,jpg,jpeg,png,WEBP,JPG,JPEG,PNG}'
);

function buildHomeBanners(): HomeBannerSlide[] {
  const desktopByNum = new Map<number, string>();
  const mobileByNum = new Map<number, string>();

  for (const rawPath of Object.keys(homeBannerModules)) {
    const publicUrl = rawPath.replace(/^\/public/, '');

    const desktopMatch = publicUrl.match(/^\/assets\/add\/([1-5])\.(webp|jpg|jpeg|png)$/i);
    if (desktopMatch) {
      const num = Number(desktopMatch[1]);
      if (!desktopByNum.has(num)) {
        desktopByNum.set(num, publicUrl);
      } else {
        warnDevOnce(
          'home-banner-dup',
          `[homeBanners] Duplicate banner file for slot ${num} ignored: ${publicUrl}`
        );
      }
      continue;
    }

    const mobileMatch = publicUrl.match(
      /^\/assets\/add\/([1-5])-mobile\.(webp|jpg|jpeg|png)$/i
    );
    if (mobileMatch) {
      const num = Number(mobileMatch[1]);
      if (!mobileByNum.has(num)) {
        mobileByNum.set(num, publicUrl);
      }
    }
  }

  const sortedNumbers = Array.from(desktopByNum.keys()).sort((a, b) => a - b);

  if (import.meta.env.DEV && sortedNumbers.length !== EXPECTED_HOME_BANNER_COUNT) {
    warnDevOnce(
      'home-banner-count',
      `[homeBanners] Found ${sortedNumbers.length} desktop banner image(s) in /public/assets/add/ (expected ${EXPECTED_HOME_BANNER_COUNT} named 1..5).`
    );
  }

  return sortedNumbers.map((num) => {
    const override = HOME_BANNER_OVERRIDES[num];
    return {
      id: `home-banner-${num}`,
      order: num,
      image: desktopByNum.get(num)!,
      mobileImage: mobileByNum.get(num),
      alt: override?.alt?.trim() || `Creative Computers banner ${num}`,
      href: override?.href?.trim() || undefined,
    };
  });
}

export const HOME_BANNERS: HomeBannerSlide[] = buildHomeBanners();

export function validateHomeBannerDimensions(
  slide: HomeBannerSlide,
  naturalWidth: number,
  naturalHeight: number,
  isMobileViewport: boolean
): void {
  if (!import.meta.env.DEV || naturalWidth <= 0 || naturalHeight <= 0) return;
  if (isMobileViewport && slide.mobileImage) return;

  const ratio = naturalWidth / naturalHeight;
  if (Math.abs(ratio - TARGET_HOME_BANNER_RATIO) > MAX_HOME_BANNER_RATIO_DELTA) {
    warnDevOnce(
      'home-banner-ratio',
      `[homeBanners] "${slide.image}" aspect ratio is ${ratio.toFixed(2)}:1 (${naturalWidth}x${naturalHeight}), which differs from 3:1.`
    );
  }
}

export function validateHomeBannerFileSizes(slides: HomeBannerSlide[]): () => void {
  if (!import.meta.env.DEV || typeof window === 'undefined' || slides.length === 0) {
    return () => {};
  }

  let cancelled = false;
  for (const slide of slides) {
    const urls = [slide.image, slide.mobileImage].filter((u): u is string => Boolean(u));
    for (const url of urls) {
      fetch(url, { method: 'HEAD' })
        .then((res) => {
          if (cancelled || !res.ok) return;
          const len = Number(res.headers.get('content-length') || '');
          if (Number.isFinite(len) && len > MAX_HOME_BANNER_BYTES) {
            warnDevOnce(
              `home-banner-size-${url}`,
              `[homeBanners] "${url}" is ${Math.round(len / 1024)} KB (over 300 KB). Please compress it for faster loading.`
            );
          }
        })
        .catch(() => {
          // Ignore HEAD check failures
        });
    }
  }

  return () => {
    cancelled = true;
  };
}
