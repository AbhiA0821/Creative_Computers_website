import { useCallback, useEffect, useState } from 'react';
import { collectUniquePublicPaths, warnDevOnce } from '@/utils/assetRegistry';

/**
 * Affiliations Data — Creative Computers (Single Source of Truth)
 * ----------------------------------------------------------------
 * Reused across Hero, About, Footer, and Courses placements.
 * Replace /public/assets/affiliations/aicpe-logo.png with the official
 * cropped logo (< 300 KB, <= 1000 px wide) when ready.
 */

export interface AffiliationEntry {
  id: string;
  fullName: string;
  shortName: string;
  role: string;
  atcCode: string;
  issuedOn: string;
  validTill: string;
  logo: string;
  url: string;
  needsReview: boolean;
}

export const AICPE_AFFILIATION: AffiliationEntry = {
  id: 'aicpe',
  fullName: 'All India Council For Professional Excellence',
  shortName: 'AICPE',
  role: 'Authorised Training Center (ATC)',
  atcCode: 'V504',
  issuedOn: '14-03-2020',
  validTill: '',
  logo: '/assets/affiliations/aicpe-logo.png',
  url: '/assets/aicpe/aicpe.jpeg',
  needsReview: true,
};

export const AFFILIATIONS: readonly AffiliationEntry[] = [AICPE_AFFILIATION];

export const MAX_AFFILIATION_LOGO_BYTES = 300 * 1024;
export const MAX_AFFILIATION_LOGO_WIDTH = 1000;

const affiliationLogoModules = import.meta.glob(
  '/public/assets/affiliations/*.{png,jpg,jpeg,webp,svg,PNG,JPG,JPEG,WEBP,SVG}'
);

const AFFILIATION_LOGO_SET = new Set<string>(
  collectUniquePublicPaths(
    affiliationLogoModules,
    (publicUrl) => /^\/assets\/affiliations\/[^/]+$/i.test(publicUrl),
    'affiliations'
  ).map((p) => p.toLowerCase())
);

export function resolveAffiliationLogoPath(
  logoPath: string,
  shortName: string
): string | undefined {
  const clean = logoPath.trim();
  if (!clean) return undefined;
  const normalized = clean.toLowerCase();
  if (!AFFILIATION_LOGO_SET.has(normalized)) {
    warnDevOnce(
      'affiliations-missing-logo',
      `[affiliations] Logo file missing at "/public${clean}". Showing "${shortName}" text badge until the official logo (< 300 KB) is added.`
    );
    return undefined;
  }
  return clean;
}

export function getAffiliationNonEmptyFields(entry: AffiliationEntry) {
  return {
    fullName: entry.fullName.trim() || undefined,
    shortName: entry.shortName.trim() || undefined,
    role: entry.role.trim() || undefined,
    atcCode: entry.atcCode.trim() || undefined,
    issuedOn: entry.issuedOn.trim() || undefined,
    validTill: entry.validTill.trim() || undefined,
    url: entry.url.trim() || undefined,
  };
}

/**
 * Automatically detects whether /public/assets/affiliations/aicpe-logo.png exists
 * and verifies size (< 300 KB) and width (<= 1000 px), falling back cleanly to the
 * "AICPE" text badge whenever missing or over 300 KB.
 */
export function useValidatedAffiliationLogo(entry: AffiliationEntry) {
  const discoveredSrc = resolveAffiliationLogoPath(entry.logo, entry.shortName);
  const [rejected, setRejected] = useState(false);

  useEffect(() => {
    setRejected(false);
    if (!discoveredSrc || typeof window === 'undefined') return;

    let cancelled = false;
    fetch(discoveredSrc, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        if (!res.ok) {
          setRejected(true);
          return;
        }
        const rawLen = res.headers.get('content-length');
        const byteSize = rawLen ? Number(rawLen) : NaN;
        if (Number.isFinite(byteSize) && byteSize > MAX_AFFILIATION_LOGO_BYTES) {
          setRejected(true);
          warnDevOnce(
            'affiliations-logo-bytes',
            `[affiliations] "${discoveredSrc}" is ${Math.round(byteSize / 1024)} KB (over 300 KB). Please compress it; showing "${entry.shortName}" text badge.`
          );
        }
      })
      .catch(() => {
        // Keep current state on transient network failure
      });

    return () => {
      cancelled = true;
    };
  }, [discoveredSrc, entry.shortName]);

  const onLogoLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const width = e.currentTarget.naturalWidth;
      if (width > MAX_AFFILIATION_LOGO_WIDTH && discoveredSrc) {
        warnDevOnce(
          'affiliations-logo-width',
          `[affiliations] "${discoveredSrc}" is ${width}px wide (over 1000 px). Please compress/resize it.`
        );
      }
    },
    [discoveredSrc]
  );

  const onLogoError = useCallback(() => {
    setRejected(true);
  }, []);

  return {
    logoSrc: rejected ? undefined : discoveredSrc,
    onLogoLoad,
    onLogoError,
  };
}
