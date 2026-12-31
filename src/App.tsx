import React, { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Preloader } from '@/components/Preloader';
import { FloatingActions } from '@/components/FloatingActions';
import { ScrollManager } from '@/components/ScrollManager';
import {
  getPrimaryContactEmail,
  getVisibleContactEmails,
  siteConfig,
} from '@/config/siteConfig';
import { getCeoProfile } from '@/data/ceoProfile';
import { SERVICE_AREAS } from '@/data/aboutContent';
import { getWorkshopById } from '@/data/pastWorkshops';
import { useIsDesktop, useReducedMotion } from '@/hooks/useReducedMotion';
import { CursorGlow, MOTION_DURATION, MOTION_EASE, makePageTransitionVariant } from '@/motion';

const NeuralBackground = React.lazy(() =>
  import('@/components/NeuralBackground').then((m) => ({ default: m.NeuralBackground }))
);
const AskCreativeAiWidget = React.lazy(() =>
  import('@/components/AskCreativeAiWidget').then((m) => ({ default: m.AskCreativeAiWidget }))
);

const HomePage = React.lazy(() => import('@/pages/HomePage'));
const AboutPage = React.lazy(() => import('@/pages/AboutPage'));
const CoursesPage = React.lazy(() => import('@/pages/CoursesPage'));
const PlacementPartnersPage = React.lazy(() => import('@/pages/PlacementPartnersPage'));
const AlumniPage = React.lazy(() => import('@/pages/AlumniPage'));
const GalleryPage = React.lazy(() => import('@/pages/GalleryPage'));
const WorkshopsPage = React.lazy(() => import('@/pages/WorkshopsPage'));
const WorkshopDetailPage = React.lazy(() => import('@/pages/WorkshopDetailPage'));
const ContactPage = React.lazy(() => import('@/pages/ContactPage'));
const EnquiryPage = React.lazy(() => import('@/pages/EnquiryPage'));
const OnlineTestsPage = React.lazy(() => import('@/pages/OnlineTestsPage'));
const ProctoredTestPage = React.lazy(() => import('@/pages/ProctoredTestPage'));
const AdminTestsPage = React.lazy(() => import('@/pages/AdminTestsPage'));
const MyReportPage = React.lazy(() => import('@/pages/MyReportPage'));

const SITE_ORIGIN = 'https://creativein6.in';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Creative Computers, Ichalkaranji | CAD, CAM, CAE, CNC & AI Courses',
  '/about': 'About Us | Creative Computers Ichalkaranji',
  '/courses': 'Our Courses & Services | Creative Computers Ichalkaranji',
  '/placement-partners': 'Placement Partners | Creative Computers Ichalkaranji',
  '/alumni': 'Our Alumni | Creative Computers Ichalkaranji',
  '/gallery': 'Gallery | Creative Computers Lab & Showcase',
  '/workshops': 'Workshops Conducted | Creative Computers',
  '/contact': 'Contact Us | Creative Computers, Mahasatta Chowk, Ichalkaranji',
  '/enquiry': 'Enquiry & Admissions | Creative Computers Ichalkaranji',
  '/online-tests': 'Online Tests & Assessments | Creative Computers',
  '/admin/tests': 'Test Administration | Creative Computers',
  '/my-report': 'My Evaluation Report | Creative Computers',
};

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  '/': 'Creative Computers in Ichalkaranji (Since 1999) — Training & placement in CAD, CAM, CAE, CNC/VMC/HMC programming, Mechanical, Civil, Interior, Electrical, Textile, Packaging & SketchUp V-Ray.',
  '/about':
    'Since 1999, Creative Computers in Ichalkaranji provides Total Solutions across CAD/CAM, CNC training, consultancy, job placement, and technical courseware.',
  '/courses':
    'Explore all 12 engineering courses and standard fees at Creative Computers, Ichalkaranji: CAD Mechanical, Sheet Metal, Civil, Interior, Electrical, Textile, Packaging, SketchUp V-Ray, CAM, CNC/VMC/HMC, CAE & AI Smart Manufacturing.',
  '/placement-partners':
    'Explore industries, engineering consultants, and civil design firms Creative Computers partners with across Major Clients, Mechanical, Civil, and Packaging sections.',
  '/alumni':
    'Meet verified Creative Computers alumni trained in CAD, CAM, CAE, CNC/VMC/HMC, and AI-assisted manufacturing across Ichalkaranji, Pune, Kolhapur, and Sangli.',
  '/gallery':
    'Photos from Creative Computers practical CAD/CAM labs, industrial visits, certifications, and training sessions in Ichalkaranji.',
  '/workshops':
    'Hands-on CAD/CAM, SolidWorks, 3D Max, and CNC/VMC workshops conducted by Creative Computers at engineering colleges and institutes.',
  '/contact':
    'Visit Creative Computers at Mahasatta Chowk, Ichalkaranji, Maharashtra, India, or call +91 93725 55234.',
  '/enquiry':
    'Enquire online for CAD, CAM, CAE, CNC/VMC/HMC, and AI-assisted engineering courses at Creative Computers, Ichalkaranji.',
  '/online-tests':
    'Take Creative Computers aptitude and technical online assessments or check your submitted evaluation report.',
  '/admin/tests':
    'Test administration portal for managing Creative Computers online assessments and candidate evaluations.',
  '/my-report':
    'View your Creative Computers assessment evaluation report using your registered mobile number and report code.',
};

const PageLoader: React.FC = () => (
  <div className="min-h-[70vh] flex items-center justify-center px-6">
    <div className="w-full max-w-md rounded-[18px] p-6 glass-card space-y-3">
      <div className="h-5 w-2/3 rounded shimmer-skeleton" />
      <div className="h-4 w-full rounded shimmer-skeleton" />
      <div className="h-4 w-4/5 rounded shimmer-skeleton" />
    </div>
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const pageVariants = makePageTransitionVariant(reducedMotion);

  useEffect(() => {
    const pathname = location.pathname;
    const workshopId = pathname.startsWith('/workshops/')
      ? decodeURIComponent(pathname.slice('/workshops/'.length))
      : undefined;
    const matchedWorkshop = workshopId ? getWorkshopById(workshopId) : undefined;

    const nextTitle =
      ROUTE_TITLES[pathname] ||
      (matchedWorkshop
        ? `${matchedWorkshop.title} | Creative Computers`
        : pathname.startsWith('/workshops/')
        ? 'Workshop Details | Creative Computers'
        : pathname.startsWith('/test/')
        ? 'Online Assessment | Creative Computers'
        : ROUTE_TITLES['/']);

    const nextDesc =
      ROUTE_DESCRIPTIONS[pathname] ||
      (matchedWorkshop
        ? `${matchedWorkshop.description} Conducted by Creative Computers (${matchedWorkshop.collegeOrOrganization}, ${matchedWorkshop.place}).`
        : pathname.startsWith('/workshops/')
        ? 'Workshop gallery, topics covered, and event details from Creative Computers.'
        : pathname.startsWith('/test/')
        ? 'Complete your scheduled technical and aptitude assessment on the Creative Computers testing portal.'
        : ROUTE_DESCRIPTIONS['/']);

    document.title = nextTitle;

    const canonicalUrl = `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`;
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const setMetaContent = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMetaContent('meta[name="description"]', nextDesc);
    setMetaContent('meta[property="og:url"]', canonicalUrl);
    setMetaContent('meta[property="og:title"]', nextTitle);
    setMetaContent('meta[property="og:description"]', nextDesc);
    setMetaContent('meta[name="twitter:title"]', nextTitle);
    setMetaContent('meta[name="twitter:description"]', nextDesc);

    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [location.pathname]);

  return (
    <>
      {/* Thin cyan-to-red wipe line on route change */}
      <AnimatePresence mode="wait">
        {!reducedMotion && (
          <m.div
            key={`wipe-${location.pathname}`}
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0.95, transformOrigin: '0% 50%' }}
            animate={{
              scaleX: [0, 1, 1],
              opacity: [0.95, 0.95, 0],
              transition: { duration: MOTION_DURATION.reveal, ease: MOTION_EASE, times: [0, 0.55, 1] },
            }}
            className="fixed top-0 inset-x-0 h-[3px] z-50 pointer-events-none bg-gradient-to-r from-[#29B6FF] via-[#0B5FB5] to-[#D8403C]"
          />
        )}
      </AnimatePresence>

      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          window.dispatchEvent(new CustomEvent('cc:page-transition-complete'));
        }}
      >
        <m.main
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onAnimationComplete={(definition) => {
            if (definition === 'animate') {
              window.dispatchEvent(new CustomEvent('cc:page-transition-complete'));
            }
          }}
          className="relative z-10 min-h-screen"
        >
          <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/placement-partners" element={<PlacementPartnersPage />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/workshops" element={<WorkshopsPage />} />
              <Route path="/workshops/:id" element={<WorkshopDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/enquiry" element={<EnquiryPage />} />
              <Route path="/online-tests" element={<OnlineTestsPage />} />
              <Route path="/test" element={<Navigate to="/online-tests" replace />} />
              <Route path="/test/:testId" element={<ProctoredTestPage />} />
              <Route path="/admin" element={<Navigate to="/admin/tests" replace />} />
              <Route path="/admin/tests" element={<AdminTestsPage />} />
              <Route path="/my-report" element={<MyReportPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </m.main>
      </AnimatePresence>
    </>
  );
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const [mountChat, setMountChat] = useState(false);

  const isAssessmentRoute =
    location.pathname.startsWith('/test/') || location.pathname.startsWith('/admin');

  // Defer mounting AskCreativeAiWidget until idle / user scroll (after initial mobile TBT window)
  useEffect(() => {
    const mount = () => setMountChat(true);
    const t = window.setTimeout(mount, 2600);
    window.addEventListener('scroll', mount, { once: true, passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('scroll', mount);
    };
  }, []);

  return (
    <div
      data-surface="light"
      className="min-h-screen app-shell-bg surface-light relative selection:bg-[#29B6FF]/25"
    >
      {!isAssessmentRoute && location.pathname !== '/my-report' && <Preloader />}
      {isDesktop && !reducedMotion && !isAssessmentRoute && (
        <Suspense fallback={null}>
          <NeuralBackground />
        </Suspense>
      )}
      <CursorGlow />
      <Navbar />
      <AnimatedRoutes />
      <Footer />
      {!isAssessmentRoute && <FloatingActions />}
      {mountChat && !isAssessmentRoute && (
        <Suspense fallback={null}>
          <AskCreativeAiWidget />
        </Suspense>
      )}
    </div>
  );
};

export function App() {
  // Build structured data email and department contactPoint entries at runtime
  useEffect(() => {
    const primaryEmail = getPrimaryContactEmail();
    const visibleEmails = getVisibleContactEmails();
    const ldEl = document.querySelector('script[type="application/ld+json"]');
    if (!ldEl?.textContent) return;
    try {
      const schema = JSON.parse(ldEl.textContent);
      const ceo = getCeoProfile();
      const [streetAddress = 'Mahasatta Chowk', addressLocality = 'Ichalkaranji'] =
        siteConfig.contact.address.split(',').map((s) => s.trim());
      if (schema.address && typeof schema.address === 'object') {
        schema.address.streetAddress = streetAddress;
        schema.address.addressLocality = addressLocality;
      }
      schema.url = SITE_ORIGIN;
      schema['@id'] = `${SITE_ORIGIN}/#organization`;
      schema.telephone = siteConfig.contact.phoneDisplay;
      schema.openingHours = schema.openingHours || 'Mo-Sa 09:00-20:00';
      schema.areaServed = [...SERVICE_AREAS];
      schema.sameAs = Object.values(siteConfig.socials).filter(
        (u) => typeof u === 'string' && u.trim().length > 0
      );
      schema.founder = {
        '@type': 'Person',
        name: ceo.name,
        jobTitle: ceo.title,
        worksFor: {
          '@type': 'EducationalOrganization',
          name: 'Creative Computers',
        },
        memberOf: {
          '@type': 'Organization',
          name: 'Ichalkaranji Engineering Association (IEA)',
        },
        alumniOf: {
          '@type': 'EducationalOrganization',
          name: ceo.educationAlumni,
        },
      };
      if (visibleEmails.length > 0 && primaryEmail) {
        schema.email = primaryEmail.address;
        schema.contactPoint = visibleEmails.map((entry) => ({
          '@type': 'ContactPoint',
          contactType: entry.label,
          email: entry.address,
          telephone: siteConfig.contact.phoneDisplay,
          areaServed: 'IN',
          availableLanguage: ['English', 'Marathi', 'Hindi'],
        }));
      } else {
        delete schema.email;
        delete schema.contactPoint;
      }
      ldEl.textContent = JSON.stringify(schema);
    } catch {
      // Ignore malformed JSON-LD
    }
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <BrowserRouter>
        <ScrollManager />
        <AppShell />
      </BrowserRouter>
    </LazyMotion>
  );
}

export default App;
