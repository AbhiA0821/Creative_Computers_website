import { COURSES, formatFeeInr } from './courses';
import { getVisibleAlumni } from './alumni';
import { getCeoProfile } from './ceoProfile';
import {
  PLACEMENT_PARTNERS_INTRO,
  getMajorPreviewPartners,
  getPartnerSectionCounts,
  getPartnerSummaryStats,
  getPartnersBySection,
} from './placementPartners';
import { PAST_WORKSHOPS, getWorkshopsSummaryCounts } from './pastWorkshops';
import {
  ABOUT_CORE_CARDS,
  AREAS_OF_EXPERTISE,
  FACILITIES_UNDER_ONE_ROOF,
  SERVICE_AREAS,
  TRUST_BADGE_TEXT,
  getAboutStory,
} from './aboutContent';
import {
  FOUNDED_YEAR,
  getPrimaryContactEmail,
  getVisibleContactEmails,
  getYearsOfExperience,
  siteConfig,
} from '@/config/siteConfig';

export interface AiReply {
  text: string;
  suggestedAction?: {
    label: string;
    to: string;
  };
}

export const AI_QUICK_REPLIES = [
  'What courses do you offer?',
  'Tell me about CNC/VMC training',
  'What is your mission & goal?',
  'Which areas & colleges do you serve?',
  'Where is the institute located?',
  'Do you provide placement support?',
];

/**
 * Predefined Knowledge Base for "Ask Creative AI" (works 100% offline with zero paid APIs).
 * Dynamically reads FOUNDED_YEAR (1999), computed years of experience, COURSES.length, and aboutContent.ts.
 */
export function queryCreativeAiKnowledgeBase(input: string): AiReply {
  const q = input.toLowerCase().trim();
  const years = getYearsOfExperience();

  if (
    q.includes('ceo') ||
    q.includes('founder') ||
    q.includes('rajeevvo') ||
    q.includes('rajeev') ||
    q.includes('raju') ||
    q.includes('kage') ||
    q.includes('owner') ||
    q.includes('leader') ||
    q.includes('director')
  ) {
    const ceo = getCeoProfile();
    return {
      text: `${ceo.name} (${ceo.title}) — ${ceo.membership}.\n\n${ceo.intro}\n\nHighlights:\n${ceo.highlights.map((h) => `• ${h}`).join('\n')}`,
      suggestedAction: { label: 'Meet Our CEO on About Us', to: '/about#leadership' },
    };
  }

  if (
    q.includes('mission') ||
    q.includes('goal') ||
    q.includes('total solution') ||
    q.includes('vision') ||
    q.includes('about') ||
    q.includes('association') ||
    q.includes('consultancy')
  ) {
    const story = getAboutStory();
    const mission = ABOUT_CORE_CARDS.find((c) => c.id === 'mission')!;
    const goal = ABOUT_CORE_CARDS.find((c) => c.id === 'goal')!;
    return {
      text: `${story.storyText}\n\n• ${mission.title}: ${mission.text}\n• ${goal.title}: ${goal.text}\n• ${TRUST_BADGE_TEXT}`,
      suggestedAction: { label: 'Read Full About Us Page', to: '/about' },
    };
  }

  if (
    q.includes('area') ||
    q.includes('college') ||
    q.includes('serve') ||
    q.includes('ichalkaranji') ||
    q.includes('pune') ||
    q.includes('jaysingpur') ||
    q.includes('kolhapur') ||
    q.includes('mumbai') ||
    q.includes('dkte') ||
    q.includes('walchand')
  ) {
    return {
      text: `We serve engineering professionals and students in ${SERVICE_AREAS.join(', ')} and surrounding areas. Facilities under one roof include: ${FACILITIES_UNDER_ONE_ROOF.map((f) => f.title).join(', ')}.`,
      suggestedAction: { label: 'Explore About Us', to: '/about' },
    };
  }

  if (
    q.includes('email') ||
    q.includes('mail') ||
    q.includes('department') ||
    q.includes('write')
  ) {
    const visibleEmails = getVisibleContactEmails();
    if (visibleEmails.length > 0) {
      const deptLines = visibleEmails
        .map((e) => `• ${e.label}: ${e.address} (${e.purpose})`)
        .join('\n');
      return {
        text: `You can write to our departments directly:\n${deptLines}\n\nFor the fastest reply, call or WhatsApp us on ${siteConfig.contact.phoneDisplay}.`,
        suggestedAction: { label: 'View Write to Us Contacts', to: '/contact#write-to-us' },
      };
    }
  }

  if (
    q.includes('location') ||
    q.includes('address') ||
    q.includes('where') ||
    q.includes('map') ||
    q.includes('ichalkaranji') ||
    q.includes('contact')
  ) {
    const primaryEmail = getPrimaryContactEmail();
    const emailNote = primaryEmail ? ` Email (${primaryEmail.label}): ${primaryEmail.address}.` : '';
    return {
      text: `Creative Computers (Since ${FOUNDED_YEAR} • ${years}+ years • ${TRUST_BADGE_TEXT}) is located at ${siteConfig.contact.address}. We serve ${SERVICE_AREAS.join(', ')} and surrounding areas. Open ${siteConfig.contact.workingHours}. Call or WhatsApp: ${siteConfig.contact.phoneDisplay}.${emailNote}`,
      suggestedAction: { label: 'View Map & Contact Details', to: '/contact' },
    };
  }

  if (
    q.includes('fee') ||
    q.includes('cost') ||
    q.includes('price') ||
    q.includes('standard fee')
  ) {
    const matchedCourse = COURSES.find((c) => {
      const lower = c.name.toLowerCase();
      return (
        q.includes(lower) ||
        (q.includes('mechanical') && c.id === 'cad-mechanical-design') ||
        (q.includes('sheet metal') && c.id === 'cad-sheet-metal') ||
        ((q.includes('civil') || q.includes('architecture')) &&
          c.id === 'cad-civil-architecture') ||
        (q.includes('interior') && c.id === 'cad-interior-design') ||
        (q.includes('electrical') && c.id === 'cad-electrical-design') ||
        (q.includes('textile') && c.id === 'cad-textile-design') ||
        (q.includes('packaging') && c.id === 'cad-packaging-design') ||
        ((q.includes('sketchup') || q.includes('v-ray') || q.includes('vray')) &&
          c.id === 'sketchup-vray') ||
        (q.includes('cam') && !q.includes('cnc') && c.id === 'cam-programming') ||
        ((q.includes('cnc') || q.includes('vmc') || q.includes('hmc')) &&
          c.id === 'cnc-vmc-hmc-programming') ||
        (q.includes('cae') && c.id === 'cae-analysis') ||
        ((q.includes('ai') || q.includes('smart')) &&
          c.id === 'ai-assisted-design-smart-manufacturing')
      );
    });

    if (matchedCourse) {
      return {
        text: `${matchedCourse.name} — ${siteConfig.courses.feeLabel}: ${formatFeeInr(matchedCourse.feeInr)} (Duration: ${matchedCourse.duration}).\n\n${siteConfig.courses.feeNote}`,
        suggestedAction: { label: 'View on Courses Page', to: `/courses#${matchedCourse.id}` },
      };
    }

    const feeList = COURSES.map((c) => `• ${c.name}: ${formatFeeInr(c.feeInr)}`).join('\n');
    return {
      text: `Standard Fees for all ${COURSES.length} courses:\n${feeList}\n\n${siteConfig.courses.feeNote}`,
      suggestedAction: { label: 'View All Courses & Fees', to: '/courses' },
    };
  }

  if (q.includes('timing') || q.includes('batch') || q.includes('duration')) {
    return {
      text: `We run flexible morning, afternoon, and evening batches (${siteConfig.contact.workingHours}) for students and working professionals. Course durations range from 1.5 to 4 months depending on the track. Visit /courses to inspect fees and durations or send an enquiry.`,
      suggestedAction: { label: 'View Courses & Durations', to: '/courses' },
    };
  }

  if (q.includes('cnc') || q.includes('vmc') || q.includes('hmc') || q.includes('cam')) {
    return {
      text: 'Our CNC / VMC / HMC Programming & Operation and CAD/CAM tracks cover G-code & M-code programming, canned cycles, Fanuc/Siemens controller workflows, G54–G59 work & tool offsets, 3D toolpath simulation, and live hands-on machine practice.',
      suggestedAction: {
        label: 'Enquire for CNC / VMC',
        to: '/enquiry?course=CNC%20%2F%20VMC%20%2F%20HMC%20Programming%20%26%20Operation',
      },
    };
  }

  if (q.includes('ai') || q.includes('smart') || q.includes('technology')) {
    return {
      text: '"Now Learn with Advanced AI Technology" — we integrate AI generative design, automated CAD drafting/BOM checks, AI-optimized CAM toolpath feed/speed tuning, and V-Ray AI denoising across our engineering programs, plus a dedicated course in AI-assisted design and smart manufacturing.',
      suggestedAction: {
        label: 'Explore AI Smart Tech Course',
        to: '/enquiry?course=AI-assisted%20design%20and%20smart%20manufacturing',
      },
    };
  }

  if (
    q.includes('partner') ||
    q.includes('client') ||
    q.includes('company') ||
    q.includes('companies') ||
    q.includes('recruiter') ||
    q.includes('fie') ||
    q.includes('ghodawat') ||
    q.includes('builder') ||
    q.includes('architect') ||
    q.includes('packaging') ||
    q.includes('carton') ||
    q.includes('industry') ||
    q.includes('industries')
  ) {
    const stats = getPartnerSummaryStats();
    const counts = getPartnerSectionCounts();
    const majorSamples = getMajorPreviewPartners(4)
      .map((p) => p.name)
      .join(', ');
    const mechSamples = getPartnersBySection('mechanical')
      .slice(0, 3)
      .map((p) => p.name)
      .join(', ');
    const civilSamples = getPartnersBySection('civil')
      .slice(0, 3)
      .map((p) => p.name)
      .join(', ');
    const packagingSamples = getPartnersBySection('packaging')
      .slice(0, 3)
      .map((p) => p.name)
      .join(', ');

    return {
      text: `${PLACEMENT_PARTNERS_INTRO}\n\nCreative Computers collaborates with ${stats.totalUnique}+ partners across ${stats.totalPlaces}+ locations:\n• Major Clients (${counts.major}): e.g. ${majorSamples}\n• Mechanical (${counts.mechanical}): e.g. ${mechSamples}\n• Civil (${counts.civil}): e.g. ${civilSamples}\n• Packaging (${counts.packaging}): e.g. ${packagingSamples}`,
      suggestedAction: { label: 'View All Placement Partners', to: '/placement-partners' },
    };
  }

  if (
    q.includes('alumni') ||
    q.includes('alumnus') ||
    q.includes('alumna') ||
    q.includes('past student') ||
    q.includes('former student')
  ) {
    const alumni = getVisibleAlumni();
    if (alumni.length > 0) {
      const sampleNames = alumni
        .slice(0, 4)
        .map((a) => {
          const meta = [
            a.currentRole,
            a.company,
            a.place,
            a.course,
            typeof a.batchYear === 'number' ? `Batch of ${a.batchYear}` : '',
          ]
            .filter(Boolean)
            .join(', ');
          return meta ? `${a.name} (${meta})` : a.name;
        })
        .join(', ');
      return {
        text: `Yes! We currently feature ${alumni.length} verified alumni ${
          alumni.length === 1 ? 'profile' : 'profiles'
        } with student consent, including ${sampleNames}.`,
        suggestedAction: { label: 'Meet Our Alumni', to: '/alumni' },
      };
    }

    return {
      text: 'Our alumni stories page is coming soon as we collect permissions from former students. You can visit the Alumni page or submit an enquiry to connect with our team.',
      suggestedAction: { label: 'Visit Alumni Page', to: '/alumni' },
    };
  }

  if (
    q.includes('placement') ||
    q.includes('job') ||
    q.includes('career') ||
    q.includes('interview') ||
    q.includes('facilit') ||
    q.includes('visit') ||
    q.includes('on-site') ||
    q.includes('onsite')
  ) {
    return {
      text: `Backed by ${years}+ years of practicing AutoCAD, CAD/CAM and CNC since ${FOUNDED_YEAR}, our motto is "Master in Training & Placement". All facilities under one roof include ${FACILITIES_UNDER_ONE_ROOF.map((f) => f.title).join(', ')}.`,
      suggestedAction: { label: 'Book Career Counselling', to: '/enquiry' },
    };
  }

  if (q.includes('workshop') || q.includes('seminar') || q.includes('college')) {
    const { workshopCount, collegeCount } = getWorkshopsSummaryCounts();
    const listText = PAST_WORKSHOPS.map(
      (w) => `• ${w.title} (${w.collegeOrOrganization}, ${w.place}${w.date ? ` — ${w.date}` : ''})`
    ).join('\n');
    return {
      text: `Creative Computers has conducted ${workshopCount} workshops across ${collegeCount} institutions:\n${listText}`,
      suggestedAction: { label: 'View Workshops Conducted', to: '/workshops' },
    };
  }

  if (
    q.includes('course') ||
    q.includes('program') ||
    q.includes('cad') ||
    q.includes('catia') ||
    q.includes('solidworks') ||
    q.includes('solid edge') ||
    q.includes('pro-e') ||
    q.includes('sketchup') ||
    q.includes('cae') ||
    q.includes('expertise')
  ) {
    const names = COURSES.map(
      (c) => `• ${c.name} [${c.category}] (${formatFeeInr(c.feeInr)})`
    ).join('\n');
    return {
      text: `Areas of expertise: ${AREAS_OF_EXPERTISE.join(', ')}.\n\nWe offer ${COURSES.length} specialized industry programs across CAD / CAM / CAE, CNC, and AI & Smart Tech:\n${names}\n\nExplore full details, curriculum modules, and standard fees on our Courses page.`,
      suggestedAction: { label: 'View All Courses & Fees', to: '/courses' },
    };
  }

  if (q.includes('phone') || q.includes('call') || q.includes('whatsapp') || q.includes('contact')) {
    return {
      text: `You can reach Creative Computers directly on Phone / WhatsApp at ${siteConfig.contact.phoneDisplay}, or visit us at ${siteConfig.contact.shortAddress}.`,
      suggestedAction: { label: 'Go to Contact Page', to: '/contact' },
    };
  }

  return {
    text: `Thanks for asking Creative AI! Since ${FOUNDED_YEAR} (${years}+ years), Creative Computers (${TRUST_BADGE_TEXT}) has practiced AutoCAD, CAD/CAM and CNC, providing Total Solutions across Training, Consultancy, Job Placement, Industrial Visit, Design & Drafting, and On-site Training. How can I help you today?`,
    suggestedAction: { label: 'Talk to Admission Counsellor', to: '/enquiry' },
  };
}
