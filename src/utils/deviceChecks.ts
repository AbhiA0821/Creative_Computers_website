export interface DeviceEligibility {
  allowed: boolean;
  reason?: string;
}

export function checkTestDeviceEligibility(): DeviceEligibility {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { allowed: true };
  }

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    return {
      allowed: false,
      reason:
        'Camera and microphone access is unavailable in this browser. Please open this link over HTTPS in Google Chrome or another modern browser.',
    };
  }

  return { allowed: true };
}

export const checkDesktopTestEligibility = checkTestDeviceEligibility;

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
