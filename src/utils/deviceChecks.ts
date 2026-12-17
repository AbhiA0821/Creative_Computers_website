export interface DeviceEligibility {
  allowed: boolean;
  reason?: string;
}

export function checkDesktopTestEligibility(): DeviceEligibility {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(
    ua
  );
  if (isMobileUa) {
    return {
      allowed: false,
      reason:
        'This protected assessment requires a laptop or desktop computer. Mobile phones and tablets are not permitted.',
    };
  }

  const width = typeof window !== 'undefined' ? window.innerWidth : 0;
  if (width < 1024) {
    return {
      allowed: false,
      reason:
        'A screen width of at least 1024px (laptop or desktop display) is required. Please maximize your browser window or switch to a laptop/desktop.',
    };
  }

  const hasCoarsePrimary =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const hasAnyFine =
    typeof window !== 'undefined' && window.matchMedia?.('(any-pointer: fine)').matches;

  if (hasCoarsePrimary && !hasAnyFine) {
    return {
      allowed: false,
      reason:
        'A touch-only device was detected. Please complete this test on a laptop or desktop with a mouse/trackpad and keyboard.',
    };
  }

  return { allowed: true };
}

export function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to encode audio clip'));
    reader.readAsDataURL(blob);
  });
}
