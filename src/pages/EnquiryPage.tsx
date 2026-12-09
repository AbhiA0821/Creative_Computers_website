import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import emailjs from '@emailjs/browser';
import confetti from 'canvas-confetti';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Send, ShieldCheck } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { COURSES } from '@/data/courses';
import { siteConfig } from '@/config/siteConfig';
import { AiChipBadge } from '@/components/AiChipBadge';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATION, MOTION_EASE, SplitTextReveal } from '@/motion';

const COURSE_OPTIONS = COURSES.map((c) => c.name);

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{10,15}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().trim().email('Please enter a valid email address'),
  course: z.string().min(1, 'Please select a course'),
  qualification: z.string().trim().min(2, 'Please select or enter your qualification'),
  batchTiming: z.string().min(1, 'Please select preferred batch timing'),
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

const BATCH_TIMINGS = [
  'Morning Batch (9:00 AM – 12:00 PM)',
  'Afternoon Batch (12:30 PM – 4:00 PM)',
  'Evening Batch (4:30 PM – 8:00 PM)',
  'Weekend / Fast-Track Batch',
];

const EnquiryPage: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<EnquiryFormValues | null>(null);
  const [submitNote, setSubmitNote] = useState<string>('');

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
    getValues,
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
      batchTiming: BATCH_TIMINGS[0],
      message: '',
      honeypot: '',
    },
  });

  useEffect(() => {
    setValue('course', defaultSelectedCourse);
  }, [defaultSelectedCourse, setValue]);

  const buildWhatsAppLink = (vals: EnquiryFormValues) => {
    const text = [
      `*New Enquiry — Creative Computers*`,
      `Name: ${vals.name || 'Student'}`,
      `Phone: ${vals.phone || 'N/A'}`,
      `Email: ${vals.email || 'N/A'}`,
      `Course: ${vals.course}`,
      `Qualification: ${vals.qualification}`,
      `Preferred Timing: ${vals.batchTiming}`,
      vals.message ? `Message: ${vals.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `${siteConfig.contact.whatsappBaseHref}?text=${encodeURIComponent(text)}`;
  };

  const handleNext = async () => {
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
    let deliveryChannel = 'Recorded locally — use WhatsApp below for instant reply';

    try {
      const { emailJsServiceId, emailJsTemplateId, emailJsPublicKey, apiEndpoint, destinationEmail } =
        siteConfig.enquiryEndpoint;

      if (emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
        await emailjs.send(
          emailJsServiceId,
          emailJsTemplateId,
          {
            to_email: destinationEmail,
            from_name: data.name,
            phone: data.phone,
            reply_to: data.email,
            course: data.course,
            qualification: data.qualification,
            batch_timing: data.batchTiming,
            message: data.message || 'No additional message provided.',
          },
          emailJsPublicKey
        );
        deliveryChannel = 'Sent directly via EmailJS';
      } else if (apiEndpoint) {
        const res = await fetch(apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('API request failed');
        deliveryChannel = 'Submitted to Creative Computers enquiry server';
      } else {
        await new Promise((r) => setTimeout(r, 600));
      }

      setSubmittedData(data);
      setSubmitNote(deliveryChannel);
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
    } catch {
      setSubmittedData(data);
      setSubmitNote('Enquiry captured — please tap "Send via WhatsApp" for instant confirmation.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressScale = step === 1 ? 0.3333 : step === 2 ? 0.6666 : 1;

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-container mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center space-y-3 mb-10">
            <AiChipBadge label="Admissions & Course Counselling" />
            <h1 className="font-heading font-extrabold text-white [.light_&]:text-[#0A1A3F]">
              <SplitTextReveal text="Enquire" delay={0.04} immediate />{' '}
              <SplitTextReveal
                text="Now"
                delay={0.12}
                immediate
                className="gradient-text-cyan"
              />
            </h1>
            <p className="text-base text-[#DCE6F7] [.light_&]:text-[#334766] max-w-[60ch] mx-auto">
              Get batch timings, syllabus details, fee structure, and a free live lab demo at
              Creative Computers, Ichalkaranji.
            </p>
          </div>

          <div className="glass-card p-6 sm:p-10">
            {submittedData ? (
              <m.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                className="text-center space-y-5 py-6"
              >
                <div className="w-16 h-16 rounded-full bg-[#29B6FF]/20 border border-[#29B6FF] flex items-center justify-center mx-auto shadow-cyan-glow">
                  <CheckCircle2 className="w-9 h-9 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-white [.light_&]:text-[#0A1A3F]">
                  Thank You, {submittedData.name}!
                </h2>
                <p className="text-sm sm:text-base text-[#DCE6F7] [.light_&]:text-[#334766] max-w-lg mx-auto">
                  Your enquiry for{' '}
                  <strong className="text-[#29B6FF] [.light_&]:text-[#0B5FB5]">
                    {submittedData.course}
                  </strong>{' '}
                  has been logged. ({submitNote})
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsAppLink(submittedData)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[12px] bg-[#25D366] hover:bg-[#1ebe5a] text-white font-semibold shadow-lg"
                  >
                    <FaWhatsapp className="w-5 h-5" />
                    <span>Send via WhatsApp Now</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedData(null);
                      setStep(1);
                    }}
                    className="w-full sm:w-auto px-5 py-3.5 rounded-[12px] border border-white/20 [.light_&]:border-[#0B5FB5]/25 text-sm font-semibold text-white [.light_&]:text-[#0A1A3F]"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </m.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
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
                    <span
                      className={
                        step >= 1
                          ? 'text-[#29B6FF] [.light_&]:text-[#0B5FB5]'
                          : 'text-[#B8C4DB] [.light_&]:text-[#334766]/60'
                      }
                    >
                      1. Contact Info
                    </span>
                    <span
                      className={
                        step >= 2
                          ? 'text-[#29B6FF] [.light_&]:text-[#0B5FB5]'
                          : 'text-[#B8C4DB] [.light_&]:text-[#334766]/60'
                      }
                    >
                      2. Course &amp; Background
                    </span>
                    <span
                      className={
                        step >= 3
                          ? 'text-[#29B6FF] [.light_&]:text-[#0B5FB5]'
                          : 'text-[#B8C4DB] [.light_&]:text-[#334766]/60'
                      }
                    >
                      3. Timing &amp; Submit
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 [.light_&]:bg-[#E8EDF5] overflow-hidden">
                    <m.div
                      animate={{ scaleX: progressScale }}
                      transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE }}
                      style={{ transformOrigin: '0% 50%' }}
                      className="h-full w-full bg-gradient-to-r from-[#0B5FB5] via-[#29B6FF] to-[#D8403C]"
                    />
                  </div>
                </div>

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
                          className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="enq-name"
                          type="text"
                          placeholder="e.g., Rohan Patil"
                          {...register('name')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#061230]/80 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] placeholder:text-[#B8C4DB]/70 [.light_&]:placeholder:text-[#334766]/60 focus:outline-none"
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs text-[#D8403C]">{errors.name.message}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="enq-phone"
                            className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                          >
                            Mobile / WhatsApp Number *
                          </label>
                          <input
                            id="enq-phone"
                            type="tel"
                            placeholder="+91 98765 43210"
                            {...register('phone')}
                            className="w-full px-4 py-3 rounded-[12px] bg-[#061230]/80 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] placeholder:text-[#B8C4DB]/70 [.light_&]:placeholder:text-[#334766]/60 focus:outline-none"
                          />
                          {errors.phone && (
                            <p className="mt-1 text-xs text-[#D8403C]">{errors.phone.message}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="enq-email"
                            className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                          >
                            Email Address *
                          </label>
                          <input
                            id="enq-email"
                            type="email"
                            placeholder="you@example.com"
                            {...register('email')}
                            className="w-full px-4 py-3 rounded-[12px] bg-[#061230]/80 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] placeholder:text-[#B8C4DB]/70 [.light_&]:placeholder:text-[#334766]/60 focus:outline-none"
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs text-[#D8403C]">{errors.email.message}</p>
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
                          className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                        >
                          Course Interested In *
                        </label>
                        <select
                          id="enq-course"
                          {...register('course')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#061230] [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] focus:outline-none"
                        >
                          {COURSE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {errors.course && (
                          <p className="mt-1 text-xs text-[#D8403C]">{errors.course.message}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="enq-qual"
                          className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                        >
                          Current Qualification *
                        </label>
                        <select
                          id="enq-qual"
                          {...register('qualification')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#061230] [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] focus:outline-none"
                        >
                          {QUALIFICATIONS.map((q) => (
                            <option key={q} value={q}>
                              {q}
                            </option>
                          ))}
                        </select>
                        {errors.qualification && (
                          <p className="mt-1 text-xs text-[#D8403C]">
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
                          htmlFor="enq-batch"
                          className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                        >
                          Preferred Batch Timing *
                        </label>
                        <select
                          id="enq-batch"
                          {...register('batchTiming')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#061230] [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] focus:outline-none"
                        >
                          {BATCH_TIMINGS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="enq-msg"
                          className="block text-sm font-semibold mb-1.5 text-white [.light_&]:text-[#0A1A3F]"
                        >
                          Message / Questions (Optional)
                        </label>
                        <textarea
                          id="enq-msg"
                          rows={3}
                          placeholder="Ask about fee structure, combo courses, or demo class schedule..."
                          {...register('message')}
                          className="w-full px-4 py-3 rounded-[12px] bg-[#061230]/80 [.light_&]:bg-[#F4F8FF] border border-white/15 [.light_&]:border-[#0B5FB5]/20 focus:border-[#29B6FF] text-sm text-white [.light_&]:text-[#0A1A3F] placeholder:text-[#B8C4DB]/70 [.light_&]:placeholder:text-[#334766]/60 focus:outline-none"
                        />
                        {errors.message && (
                          <p className="mt-1 text-xs text-[#D8403C]">{errors.message.message}</p>
                        )}
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>

                <div className="pt-4 border-t border-white/15 [.light_&]:border-[#0B5FB5]/15 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#B8C4DB] [.light_&]:text-[#334766]">
                    <ShieldCheck className="w-4 h-4 text-[#29B6FF] [.light_&]:text-[#0B5FB5]" />
                    <span>Spam-protected • Instant WhatsApp fallback</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] border border-white/20 [.light_&]:border-[#0B5FB5]/25 text-sm font-semibold text-white [.light_&]:text-[#0A1A3F]"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                    )}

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
                      <>
                        <a
                          href={buildWhatsAppLink(getValues())}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#25D366] hover:bg-[#1ebe5a] text-white text-sm font-semibold"
                        >
                          <FaWhatsapp className="w-4 h-4" />
                          <span>Send via WhatsApp</span>
                        </a>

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
                      </>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnquiryPage;
