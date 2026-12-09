import { COURSES } from './courses';
import { PAST_WORKSHOPS, getWorkshopsSummaryCounts } from './pastWorkshops';
import {
  ABOUT_CORE_CARDS,
  AREAS_OF_EXPERTISE,
  FACILITIES_UNDER_ONE_ROOF,
  SERVICE_AREAS,
  TRUST_BADGE_TEXT,
  getAboutStory,
} from './aboutContent';
import { FOUNDED_YEAR, getYearsOfExperience, siteConfig } from '@/config/siteConfig';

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
    q.includes('jaysingpur') ||
    q.includes('hatkanangale') ||
    q.includes('shiroli') ||
    q.includes('nidasoshi') ||
    q.includes('kore') ||
    q.includes('dkte') ||
    q.includes('walchand') ||
    q.includes('sangli')
  ) {
    return {
      text: `We serve engineering professionals and students in ${SERVICE_AREAS.join(', ')} and surrounding areas. Facilities under one roof include: ${FACILITIES_UNDER_ONE_ROOF.map((f) => f.title).join(', ')}.`,
      suggestedAction: { label: 'Explore About Us', to: '/about' },
    };
  }

  if (
    q.includes('location') ||
    q.includes('address') ||
    q.includes('where') ||
    q.includes('map') ||
    q.includes('ichalkaranji')
  ) {
    return {
      text: `Creative Computers (Since ${FOUNDED_YEAR} • ${years}+ years • ${TRUST_BADGE_TEXT}) is located at ${siteConfig.contact.address}. We serve ${SERVICE_AREAS.join(', ')} and surrounding areas. Open ${siteConfig.contact.workingHours}. Call or WhatsApp: ${siteConfig.contact.phoneDisplay}.`,
      suggestedAction: { label: 'View Map & Directions', to: '/contact' },
    };
  }

  if (
    q.includes('fee') ||
    q.includes('cost') ||
    q.includes('price') ||
    q.includes('timing') ||
    q.includes('batch') ||
    q.includes('duration')
  ) {
    return {
      text: `We run flexible morning, afternoon, and evening batches (${siteConfig.contact.workingHours}) for students and working professionals. Course durations range from 1.5 to 4 months depending on the track. Submit a quick enquiry for exact fee structure & batch availability.`,
      suggestedAction: { label: 'Enquire for Fees & Timings', to: '/enquiry' },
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
      (w) => `• ${w.title} (${w.collegeOrOrganization}, ${w.place} — ${w.date})`
    ).join('\n');
    return {
      text: `Creative Computers has conducted ${workshopCount} college workshops across ${collegeCount} institutions:\n${listText}`,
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
    const names = COURSES.map((c) => `• ${c.name}`).join('\n');
    return {
      text: `Areas of expertise: ${AREAS_OF_EXPERTISE.join(', ')}.\n\nWe offer ${COURSES.length} specialized industry programs:\n${names}\n\nClick any course card on the Home page to inspect its syllabus or enquire directly.`,
      suggestedAction: { label: 'Enquire About a Course', to: '/enquiry' },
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
