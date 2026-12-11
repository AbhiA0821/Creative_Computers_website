import emailjs from '@emailjs/browser';
import { COURSES } from '@/data/courses';
import { GOOGLE_FORM_COURSE_OPTIONS, siteConfig } from '@/config/siteConfig';

export interface EnquiryPayloadInput {
  name: string;
  phone: string;
  email?: string;
  course?: string;
  qualification: string;
  message?: string;
  honeypot?: string;
}

export interface EnquirySubmitResult {
  ok: boolean;
  googleFormConfigured: boolean;
  googleFormSent: boolean;
  emailConfigured: boolean;
  emailSent: boolean;
  autoReplySent: boolean;
  rateLimited?: boolean;
  retryAfterSeconds?: number;
  honeypotTriggered?: boolean;
  missingEnvVars: string[];
  errorMessage?: string;
}

const CHANNEL_TIMEOUT_MS = 10_000;
const RATE_LIMIT_MS = 30_000;
const RATE_LIMIT_STORAGE_KEY = 'cc_last_enquiry_submit_at';
const GOOGLE_FORM_URL_PREFIX = 'https://docs.google.com/forms/d/e/';
const GOOGLE_FORM_URL_SUFFIX = '/formResponse';
const GOOGLE_FORM_ENTRY_REGEX = /^entry\.\d+$/;
const DEFAULT_COURSE_FALLBACK = 'Other / Not sure';

interface GoogleFormEnvConfig {
  url: string;
  fields: {
    VITE_GF_NAME: string;
    VITE_GF_PHONE: string;
    VITE_GF_EMAIL: string;
    VITE_GF_COURSE: string;
    VITE_GF_QUALIFICATION: string;
    VITE_GF_MESSAGE: string;
  };
}

function getGoogleFormEnvConfig(): GoogleFormEnvConfig {
  return {
    url: (import.meta.env.VITE_GOOGLE_FORM_URL || '').trim(),
    fields: {
      VITE_GF_NAME: (import.meta.env.VITE_GF_NAME || '').trim(),
      VITE_GF_PHONE: (import.meta.env.VITE_GF_PHONE || '').trim(),
      VITE_GF_EMAIL: (import.meta.env.VITE_GF_EMAIL || '').trim(),
      VITE_GF_COURSE: (import.meta.env.VITE_GF_COURSE || '').trim(),
      VITE_GF_QUALIFICATION: (import.meta.env.VITE_GF_QUALIFICATION || '').trim(),
      VITE_GF_MESSAGE: (import.meta.env.VITE_GF_MESSAGE || '').trim(),
    },
  };
}

/**
 * Development-only startup checks:
 * 1. Ensure COURSES names match GOOGLE_FORM_COURSE_OPTIONS (excluding "Other / Not sure").
 * 2. Validate VITE_GOOGLE_FORM_URL and VITE_GF_* formats without printing env values.
 */
function runDevStartupChecks(): void {
  const courseNames = COURSES.map((c) => c.name);
  const googleOptionsSet = new Set<string>(GOOGLE_FORM_COURSE_OPTIONS);
  const courseNamesSet = new Set<string>(courseNames);

  const missingInGoogleForm = courseNames.filter((name) => !googleOptionsSet.has(name));
  const extraInGoogleForm = GOOGLE_FORM_COURSE_OPTIONS.filter(
    (opt) => opt !== DEFAULT_COURSE_FALLBACK && !courseNamesSet.has(opt)
  );

  if (missingInGoogleForm.length > 0 || extraInGoogleForm.length > 0) {
    console.warn('[Enquiry Service] Course option mismatch between courses.ts and GOOGLE_FORM_COURSE_OPTIONS:', {
      missingInGoogleForm,
      extraInGoogleForm,
    });
  }

  const { url, fields } = getGoogleFormEnvConfig();
  if (!url) {
    console.warn('[Enquiry Service] Missing environment variable: VITE_GOOGLE_FORM_URL');
  } else if (url.includes('/viewform')) {
    console.warn(
      '[Enquiry Service] Invalid VITE_GOOGLE_FORM_URL: URL points to /viewform instead of /formResponse.'
    );
  } else if (!url.startsWith(GOOGLE_FORM_URL_PREFIX) || !url.endsWith(GOOGLE_FORM_URL_SUFFIX)) {
    console.warn(
      `[Enquiry Service] Invalid VITE_GOOGLE_FORM_URL: must start with ${GOOGLE_FORM_URL_PREFIX} and end with ${GOOGLE_FORM_URL_SUFFIX}.`
    );
  }

  for (const [envName, envValue] of Object.entries(fields)) {
    if (!envValue) {
      console.warn(`[Enquiry Service] Missing environment variable: ${envName}`);
    } else if (!GOOGLE_FORM_ENTRY_REGEX.test(envValue)) {
      console.warn(
        `[Enquiry Service] Invalid ${envName}: must match pattern entry.<digits>.`
      );
    }
  }
}

if (import.meta.env.DEV) {
  runDevStartupChecks();
}

/** Strip HTML tags & non-printable control characters cleanly. */
export function sanitizeText(value: string | undefined, maxLength: number): string {
  if (!value) return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/** Validate Indian mobile numbers: 10 digits starting with 6–9, optional +91 / 91 / 0 prefix. */
export function isValidIndianPhone(rawPhone: string): boolean {
  const digits = rawPhone.replace(/[\s()-]/g, '');
  return /^(\+91|91|0)?[6-9]\d{9}$/.test(digits);
}

function getKolkattaTimestamp(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function getRemainingRateLimitSeconds(): number {
  try {
    const raw = window.localStorage.getItem(RATE_LIMIT_STORAGE_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= RATE_LIMIT_MS) return 0;
    return Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

function markSubmittedNow(): void {
  try {
    window.localStorage.setItem(RATE_LIMIT_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

export function buildEnquiryWhatsAppUrl(values: Partial<EnquiryPayloadInput>): string {
  const name = sanitizeText(values.name, 80);
  const phone = sanitizeText(values.phone, 20);
  const email = sanitizeText(values.email, 120);
  const course = sanitizeText(values.course, 120);
  const qualification = sanitizeText(values.qualification, 120);
  const message = sanitizeText(values.message, 600);

  const lines = [
    '*New Enquiry — Creative Computers*',
    `Name: ${name || 'Not provided'}`,
    `Phone: ${phone || 'Not provided'}`,
    email ? `Email: ${email}` : '',
    course ? `Course: ${course}` : '',
    qualification ? `Qualification: ${qualification}` : '',
    message ? `Message: ${message}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `${siteConfig.contact.whatsappBaseHref}?text=${encodeURIComponent(lines)}`;
}

/**
 * Submit an enquiry across all configured online channels (Google Form + EmailJS + optional Auto-Reply)
 * in parallel with 10s timeouts, honeypot rejection, field sanitization, and 30s browser rate limiting.
 */
export async function submitEnquiry(rawValues: EnquiryPayloadInput): Promise<EnquirySubmitResult> {
  const { url: googleFormUrl, fields: gfFields } = getGoogleFormEnvConfig();
  const {
    emailJsServiceId,
    emailJsTemplateId,
    emailJsPublicKey,
    emailJsAutoReplyTemplateId,
  } = siteConfig.enquiryEndpoint;

  const googleFormConfigured = Boolean(
    googleFormUrl &&
      gfFields.VITE_GF_NAME &&
      gfFields.VITE_GF_PHONE &&
      gfFields.VITE_GF_EMAIL &&
      gfFields.VITE_GF_COURSE &&
      gfFields.VITE_GF_QUALIFICATION &&
      gfFields.VITE_GF_MESSAGE
  );
  const emailConfigured = Boolean(emailJsServiceId && emailJsTemplateId && emailJsPublicKey);

  if (rawValues.honeypot && rawValues.honeypot.trim().length > 0) {
    return {
      ok: false,
      googleFormConfigured,
      googleFormSent: false,
      emailConfigured,
      emailSent: false,
      autoReplySent: false,
      honeypotTriggered: true,
      missingEnvVars: [],
      errorMessage: 'Spam protection triggered.',
    };
  }

  const retryAfterSeconds = getRemainingRateLimitSeconds();
  if (retryAfterSeconds > 0) {
    return {
      ok: false,
      googleFormConfigured,
      googleFormSent: false,
      emailConfigured,
      emailSent: false,
      autoReplySent: false,
      rateLimited: true,
      retryAfterSeconds,
      missingEnvVars: [],
      errorMessage: `Please wait ${retryAfterSeconds} seconds before sending another enquiry.`,
    };
  }

  const clean = {
    timestamp: getKolkattaTimestamp(),
    name: sanitizeText(rawValues.name, 80),
    phone: sanitizeText(rawValues.phone, 20),
    email: sanitizeText(rawValues.email, 120),
    course: sanitizeText(rawValues.course, 120) || DEFAULT_COURSE_FALLBACK,
    qualification: sanitizeText(rawValues.qualification, 120),
    message: sanitizeText(rawValues.message, 600),
  };

  const missingEnvVars: string[] = [];
  if (!googleFormUrl) missingEnvVars.push('VITE_GOOGLE_FORM_URL');
  for (const [envName, envValue] of Object.entries(gfFields)) {
    if (!envValue) missingEnvVars.push(envName);
  }
  if (!emailJsServiceId) missingEnvVars.push('VITE_EMAILJS_SERVICE_ID');
  if (!emailJsTemplateId) missingEnvVars.push('VITE_EMAILJS_TEMPLATE_ID');
  if (!emailJsPublicKey) missingEnvVars.push('VITE_EMAILJS_PUBLIC_KEY');

  if (import.meta.env.DEV && missingEnvVars.length > 0) {
    console.warn(
      `[Enquiry Service] Missing environment variable(s): ${missingEnvVars.join(', ')}`
    );
  }

  const tasks: Array<Promise<{ channel: 'googleForm' | 'email' | 'autoreply' }>> = [];

  if (googleFormConfigured) {
    tasks.push(
      (async () => {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), CHANNEL_TIMEOUT_MS);
        try {
          const body = new URLSearchParams({
            [gfFields.VITE_GF_NAME]: clean.name,
            [gfFields.VITE_GF_PHONE]: clean.phone,
            [gfFields.VITE_GF_EMAIL]: clean.email,
            [gfFields.VITE_GF_COURSE]: clean.course,
            [gfFields.VITE_GF_QUALIFICATION]: clean.qualification,
            [gfFields.VITE_GF_MESSAGE]: clean.message,
          });
          await fetch(googleFormUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body,
            signal: controller.signal,
          });
          return { channel: 'googleForm' as const };
        } finally {
          window.clearTimeout(timeoutId);
        }
      })()
    );
  }

  if (emailConfigured) {
    tasks.push(
      withTimeout(
        emailjs.send(
          emailJsServiceId,
          emailJsTemplateId,
          {
            name: clean.name,
            from_name: clean.name,
            phone: clean.phone,
            email: clean.email,
            reply_to: clean.email,
            course: clean.course,
            qualification: clean.qualification,
            message: clean.message || 'No additional message provided.',
            timestamp: clean.timestamp,
          },
          emailJsPublicKey
        ),
        CHANNEL_TIMEOUT_MS,
        'EmailJS'
      ).then(() => ({ channel: 'email' as const }))
    );

    if (emailJsAutoReplyTemplateId && clean.email) {
      tasks.push(
        withTimeout(
          emailjs.send(
            emailJsServiceId,
            emailJsAutoReplyTemplateId,
            {
              to_email: clean.email,
              name: clean.name,
              course: clean.course,
              qualification: clean.qualification,
              timestamp: clean.timestamp,
            },
            emailJsPublicKey
          ),
          CHANNEL_TIMEOUT_MS,
          'EmailJS Auto-Reply'
        ).then(() => ({ channel: 'autoreply' as const }))
      );
    }
  }

  if (tasks.length === 0) {
    return {
      ok: false,
      googleFormConfigured,
      googleFormSent: false,
      emailConfigured,
      emailSent: false,
      autoReplySent: false,
      missingEnvVars,
      errorMessage: `We could not send your enquiry online right now. Please use the WhatsApp button or call ${siteConfig.contact.phoneDisplay}`,
    };
  }

  const settled = await Promise.allSettled(tasks);
  let googleFormSent = false;
  let emailSent = false;
  let autoReplySent = false;

  for (const res of settled) {
    if (res.status === 'fulfilled') {
      if (res.value.channel === 'googleForm') googleFormSent = true;
      if (res.value.channel === 'email') emailSent = true;
      if (res.value.channel === 'autoreply') autoReplySent = true;
    }
  }

  const ok = googleFormSent || emailSent;
  if (ok) {
    markSubmittedNow();
  }

  return {
    ok,
    googleFormConfigured,
    googleFormSent,
    emailConfigured,
    emailSent,
    autoReplySent,
    missingEnvVars,
    errorMessage: ok
      ? undefined
      : `We could not send your enquiry online right now. Please use the WhatsApp button or call ${siteConfig.contact.phoneDisplay}`,
  };
}
