import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import confetti from 'canvas-confetti';
import { AnimatePresence, m } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { COURSES } from '@/data/courses';
import { buildDepartmentMailtoHref, getContactEmailById, siteConfig } from '@/config/siteConfig';
import { AiChipBadge } from '@/components/AiChipBadge';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, SplitTextReveal } from '@/motion';
import {
  type EnquirySubmitResult,
  buildEnquiryWhatsAppUrl,
  isValidIndianPhone,
  submitEnquiry,
} from '@/services/enquiry';

const COURSE_OPTIONS = [...COURSES.map((c) => c.name), 'Other / Not sure'];

const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name')
    .max(80, 'Name cannot exceed 80 characters'),
  phone: z
    .string()
    .trim()
    .refine(isValidIndianPhone, 'Enter a valid 10-digit Indian mobile number (optional +91)'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(120, 'Email cannot exceed 120 characters'),
  course: z.string().trim().max(120).optional(),
  qualification: z.string().trim().min(2, 'Please select or enter your qualification').max(120),
  message: z.string().trim().max(600, 'Message cannot exceed 600 characters').optional(),
  honeypot: z.string().max(0).optional(),
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

const QUALIFICATIONS = [
  'Diploma in Engineering (Mechanical/Civil/Electrical)',
  'B.E. / B.Tech / Engineering Student',
  'ITI / CNC Operator / Working Professional',
  'Architecture / Interior Design Student',
  'Textile / Packaging Industry Professional',
  '12th / Graduate / Other',
];

const DevTestEnquiryPanel: React.FC = () => {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<EnquirySubmitResult | null>(null);

  const handleSendTest = async () => {
    setTesting(true);
    try {
      const res = await submitEnquiry({
        name: 'TEST - ignore',
        phone: '9999999999',
        email: 'test@example.com',
        course: 'CNC / VMC / HMC Programming & Operation',
        qualification: 'TEST',
        message: 'Test from dev',
      });
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  const renderChannelState = (configured: boolean, sent: boolean) => {
    if (!configured) return 'Not configured (skipped)';
    return sent ? 'Succeeded' : 'Failed';
  };

  return (
    <div className="mt-6 p-4 rounded-xl border border-dashed border-[#0B5FB5]/40 bg-[#F4F8FF] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#0B5FB5]">
          Dev Only — Channel Test
        </span>
        <button
          type="button"
          onClick={handleSendTest}
          disabled={testing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] border border-[#0B5FB5]/40 bg-white text-xs font-semibold text-[#0A1A3F] hover:border-[#29B6FF] disabled:opacity-60"
        >
          {testing ? 'Sending test enquiry...' : 'Send test enquiry'}
        </button>
      </div>
      {testResult && (
        <div className="text-xs space-y-1 text-[#334766] font-mono">
          <div>
            Google Form:{' '}
            {renderChannelState(testResult.googleFormConfigured, testResult.googleFormSent)}
          </div>
          <div>
            EmailJS: {renderChannelState(testResult.emailConfigured, testResult.emailSent)}
          </div>
          {testResult.emailConfigured && (
            <div>Auto-Reply: {testResult.autoReplySent ? 'Succeeded' : 'Skipped / Failed'}</div>
          )}
          {testResult.errorMessage && (
            <div className="text-[#A1201D]">Note: {testResult.errorMessage}</div>
          )}
        </div>
      )}
    </div>
  );
};

const EnquiryPage: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<EnquiryFormValues | null>(null);
  const [submitNote, setSubmitNote] = useState<string>('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [highlightWhatsApp, setHighlightWhatsApp] = useState(false);

  const paramCourse = searchParams.get('course') || '';

  const defaultSelectedCourse = (() => {
    if (paramCourse && COURSE_OPTIONS.includes(paramCourse)) {
      return paramCourse;
    }
    return COURSES[0].name;
  })();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      course: defaultSelectedCourse,
      qualification: QUALIFICATIONS[0],
      message: '',
      honeypot: '',
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    setValue('course', defaultSelectedCourse);
  }, [defaultSelectedCourse, setValue]);

  const handleWhatsAppClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    const validForWhatsApp = await trigger(['name', 'phone']);
    if (!validForWhatsApp) {
      e.preventDefault();
      if (step !== 1) setStep(1);
    }
  };

  const handleNext = async () => {
    setSubmitError(null);
    if (step === 1) {
      const valid = await trigger(['name', 'phone', 'email']);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await trigger(['course', 'qualification']);
      if (valid) setStep(3);
    }
  };

  const onSubmit = async (data: EnquiryFormValues) => {
    if (data.honeypot && data.honeypot.length > 0) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setHighlightWhatsApp(false);

    try {
      const result = await submitEnquiry(data);

      if (result.ok) {
        const channels: string[] = [];
        if (result.googleFormSent) channels.push('Google Form');
        if (result.emailSent) channels.push('Email');
        setSubmittedData(data);
        setSubmitNote(`Sent via ${channels.join(' & ')}`);
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
      } else {
        setSubmitError(
          result.errorMessage ||
            `We could not send your enquiry online right now. Please use the WhatsApp button or call ${siteConfig.contact.phoneDisplay}`
        );
        setHighlightWhatsApp(true);
      }
    } catch {
      setSubmitError(
        `We could not send your enquiry online right now. Please use the WhatsApp button or call ${siteConfig.contact.phoneDisplay}`
      );
      setHighlightWhatsApp(true);
    } finally {
      setSubmitting(false);
    }
  };

  const progressScale = step === 1 ? 0.3333 : step === 2 ? 0.6666 : 1;
  const whatsAppUrl = buildEnquiryWhatsAppUrl(watchedValues);
  const admissionsEmail = getContactEmailById('admissions');

  return (
    <div className="pt-28 pb-20">
      <div className="site-container">
        <div className="max-w-3xl mx-auto">
          <div className="text-center space-y-3 mb-10">
            <AiChipBadge label="Admissions & Course Counselling" />
            <h1 className="font-heading font-extrabold text-[#0A1A3F]">
              <SplitTextReveal text="Enquire" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Now"
                delay={0.12}
                immediate
                className="text-gradient"
              />
            </h1>
            <p className="text-base text-[#334766] max-w-[60ch] mx-auto">
              Get batch timings, syllabus details, fee structure, and a free live lab demo at
              Creative Computers, Ichalkaranji.
            </p>
          </div>

          <div className="light-card p-6 sm:p-10 overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B5FB5] to-[#29B6FF]" />
            {submittedData ? (
              <m.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                className="text-center space-y-5 py-6"
              >
                <div className="w-16 h-16 rounded-full bg-[#0B5FB5]/10 border border-[#0B5FB5]/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9 text-[#0B5FB5]" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-[#0A1A3F]">
                  Thank you, we will contact you soon
                </h2>
                <p className="text-sm sm:text-base text-[#334766] max-w-lg mx-auto">
                  Your enquiry for{' '}
                  <strong className="text-[#0B5FB5]">
                    {submittedData.course || 'Other / Not sure'}
                  </strong>{' '}
                  has been received ({submitNote}).
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={buildEnquiryWhatsAppUrl(submittedData)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[12px] bg-[#15803D] hover:bg-[#166534] text-white font-semibold shadow-lg"
                  >
                    <FaWhatsapp className="w-5 h-5" />
                    <span>Also message us on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedData(null);
                      setSubmitError(null);
                      setHighlightWhatsApp(false);
                      setStep(1);
                    }}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-[12px] border border-[#0B5FB5]/25 text-sm font-semibold text-[#0A1A3F] hover:border-[#29B6FF]"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </m.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
                {/* Honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register('honeypot')}
                />

                {/* Step Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className={step >= 1 ? 'text-[#0B5FB5]' : 'text-[#475569]'}>
                      1. Contact Info
                    </span>
                    <span className={step >= 2 ? 'text-[#0B5FB5]' : 'text-[#475569]'}>
                      2. Course &amp; Background
                    </span>
                    <span className={step >= 3 ? 'text-[#0B5FB5]' : 'text-[#475569]'}>
                      3. Message &amp; Submit
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E8EDF5] overflow-hidden">
                    <m.div
                      animate={{ scaleX: progressScale }}
                      transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                      style={{ transformOrigin: '0% 50%' }}
                      className="h-full w-full bg-gradient-to-r from-[#0B5FB5] via-[#29B6FF] to-[#D8403C]"
                    />
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-[#D8403C]/10 border border-[#D8403C]/45 space-y-3"
                  >
                    <div className="flex items-start gap-2.5 text-sm text-[#0A1A3F]">
                      <AlertCircle
                        className="w-5 h-5 text-[#A1201D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="font-medium leading-relaxed">{submitError}</p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 pl-7">
                      <a
                        href={whatsAppUrl}
                        onClick={handleWhatsAppClick}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold ring-2 ring-[#25D366] shadow-[0_0_20px_rgba(37,211,102,0.35)]"
                      >
                        <FaWhatsapp className="w-4 h-4" />
                        <span>Send via WhatsApp</span>
                      </a>
                      <a
                        href={siteConfig.contact.phoneHref}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] border border-[#0B5FB5]/25 bg-white text-xs sm:text-sm font-semibold text-[#0A1A3F]"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Call {siteConfig.contact.phoneDisplay}</span>
                      </a>
                    </div>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <m.div
                      key="step-1"
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
                      transition={{ duration: 0.25, ease: MOTION_EASE }}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="enq-name"
                          className="block text-sm font-semibold mb-1.5 text-[#0A1A3F]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="enq-name"
                          type="text"
                          maxLength={80}
                          placeholder="e.g., Rohan Patil"
                          {...register('name')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#F4F8FF] border border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-[#0A1A3F] placeholder:text-[#475569]/70 focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs text-[#A1201D] font-medium">
                            {errors.name.message}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="enq-phone"
                            className="block text-sm font-semibold mb-1.5 text-[#0A1A3F]"
                          >
                            Mobile / WhatsApp Number *
                          </label>
                          <input
                            id="enq-phone"
                            type="tel"
                            maxLength={20}
                            placeholder="+91 98765 43210"
                            {...register('phone')}
                            className="w-full px-4 py-3 rounded-[12px] bg-[#F4F8FF] border border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-[#0A1A3F] placeholder:text-[#475569]/70 focus:outline-none"
                          />
                          {errors.phone && (
                            <p className="mt-1 text-xs text-[#A1201D] font-medium">
                              {errors.phone.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="enq-email"
                            className="block text-sm font-semibold mb-1.5 text-[#0A1A3F]"
                          >
                            Email Address * (not needed for WhatsApp)
                          </label>
                          <input
                            id="enq-email"
                            type="email"
                            maxLength={120}
                            placeholder="you@example.com"
                            {...register('email')}
                            className="w-full px-4 py-3 rounded-[12px] bg-[#F4F8FF] border border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-[#0A1A3F] placeholder:text-[#475569]/70 focus:outline-none"
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs text-[#A1201D] font-medium">
                              {errors.email.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </m.div>
                  )}

                  {step === 2 && (
                    <m.div
                      key="step-2"
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
                      transition={{ duration: 0.25, ease: MOTION_EASE }}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="enq-course"
                          className="block text-sm font-semibold mb-1.5 text-[#0A1A3F]"
                        >
                          Course Interested In *
                        </label>
                        <select
                          id="enq-course"
                          {...register('course')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#F4F8FF] border border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-[#0A1A3F] focus:outline-none"
                        >
                          {COURSE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {errors.course && (
                          <p className="mt-1 text-xs text-[#A1201D] font-medium">
                            {errors.course.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="enq-qual"
                          className="block text-sm font-semibold mb-1.5 text-[#0A1A3F]"
                        >
                          Current Qualification *
                        </label>
                        <select
                          id="enq-qual"
                          {...register('qualification')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#F4F8FF] border border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-[#0A1A3F] focus:outline-none"
                        >
                          {QUALIFICATIONS.map((q) => (
                            <option key={q} value={q}>
                              {q}
                            </option>
                          ))}
                        </select>
                        {errors.qualification && (
                          <p className="mt-1 text-xs text-[#A1201D] font-medium">
                            {errors.qualification.message}
                          </p>
                        )}
                      </div>
                    </m.div>
                  )}

                  {step === 3 && (
                    <m.div
                      key="step-3"
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
                      transition={{ duration: 0.25, ease: MOTION_EASE }}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="enq-msg"
                          className="block text-sm font-semibold mb-1.5 text-[#0A1A3F]"
                        >
                          Message / Questions (Optional)
                        </label>
                        <textarea
                          id="enq-msg"
                          rows={3}
                          maxLength={600}
                          placeholder="Ask about fee structure, combo courses, or demo class schedule..."
                          {...register('message')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#F4F8FF] border border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-[#0A1A3F] placeholder:text-[#475569]/70 focus:outline-none"
                        />
                        {errors.message && (
                          <p className="mt-1 text-xs text-[#A1201D] font-medium">
                            {errors.message.message}
                          </p>
                        )}
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>

                <div className="pt-4 border-t border-[#0B5FB5]/12 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#475569]">
                    <ShieldCheck className="w-4 h-4 text-[#0B5FB5]" />
                    <span>Spam-protected • Instant WhatsApp option</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] border border-[#0B5FB5]/25 text-sm font-semibold text-[#0A1A3F]"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                    )}

                    <a
                      href={whatsAppUrl}
                      onClick={handleWhatsAppClick}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-all ${
                        highlightWhatsApp
                          ? 'ring-2 ring-[#25D366] shadow-[0_0_24px_rgba(37,211,102,0.45)] scale-[1.02]'
                          : ''
                      }`}
                    >
                      <FaWhatsapp className="w-4 h-4" />
                      <span>Send via WhatsApp</span>
                    </a>

                    {step < 3 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-[12px] bg-[#0B5FB5] hover:bg-[#094d94] text-white text-sm font-semibold shadow-royal-glow"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-6 py-2.5 btn-primary-red disabled:opacity-60 text-sm font-semibold"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Submit Enquiry</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>

          {admissionsEmail && (
            <p className="mt-5 text-center text-sm text-[#334766]">
              Prefer email? Write to{' '}
              <a
                href={buildDepartmentMailtoHref(admissionsEmail)}
                aria-label={`Email Admissions at ${admissionsEmail.address}`}
                className="font-semibold text-[#0B5FB5] hover:underline"
              >
                {admissionsEmail.address}
              </a>
              .
            </p>
          )}

          {import.meta.env.DEV && <DevTestEnquiryPanel />}
        </div>
      </div>
    </div>
  );
};

export default EnquiryPage;
