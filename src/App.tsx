import React, { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Preloader } from '@/components/Preloader';
import { FloatingActions } from '@/components/FloatingActions';
import { useTheme } from '@/hooks/useTheme';
import { useIsDesktop, useIsTouchDevice, useReducedMotion } from '@/hooks/useReducedMotion';
import { CursorGlow, MOTION_DURATION, MOTION_EASE, makePageTransitionVariant } from '@/motion';

const NeuralBackground = React.lazy(() =>
  import('@/components/NeuralBackground').then((m) => ({ default: m.NeuralBackground }))
);
const AskCreativeAiWidget = React.lazy(() =>
  import('@/components/AskCreativeAiWidget').then((m) => ({ default: m.AskCreativeAiWidget }))
);

const HomePage = React.lazy(() => import('@/pages/HomePage'));
const AboutPage = React.lazy(() => import('@/pages/AboutPage'));
const GalleryPage = React.lazy(() => import('@/pages/GalleryPage'));
const WorkshopsPage = React.lazy(() => import('@/pages/WorkshopsPage'));
const WorkshopDetailPage = React.lazy(() => import('@/pages/WorkshopDetailPage'));
const ContactPage = React.lazy(() => import('@/pages/ContactPage'));
const EnquiryPage = React.lazy(() => import('@/pages/EnquiryPage'));

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Creative Computers | Master in Training & Placement — CAD/CAM, CNC/VMC & AI',
  '/about': 'About Us | Creative Computers Ichalkaranji',
  '/gallery': 'Gallery | Creative Computers Lab & Showcase',
  '/workshops': 'Workshops Conducted | Creative Computers',
  '/contact': 'Contact Us | Mahasatta Chowk, Ichalkaranji',
  '/enquiry': 'Enquiry & Admissions | Creative Computers',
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
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title =
      ROUTE_TITLES[location.pathname] ||
      (location.pathname.startsWith('/workshops/')
        ? 'Workshop Details | Creative Computers'
        : 'Creative Computers | Master in Training & Placement');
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

      <AnimatePresence mode="wait">
        <m.main
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="relative z-10 min-h-screen"
        >
          <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/workshops" element={<WorkshopsPage />} />
              <Route path="/workshops/:id" element={<WorkshopDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/enquiry" element={<EnquiryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </m.main>
      </AnimatePresence>
    </>
  );
};

export function App() {
  const { theme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isTouch = useIsTouchDevice();
  const [mountChat, setMountChat] = useState(false);

  // Enable Lenis smooth scrolling only on non-touch desktop & when reduced motion is off
  useEffect(() => {
    if (reducedMotion || !isDesktop || isTouch) return;
    let cancelled = false;
    let rafId = 0;
    let lenisInstance: { raf: (t: number) => void; destroy: () => void } | null = null;

    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenisInstance = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      });
      const raf = (time: number) => {
        lenisInstance?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      lenisInstance?.destroy();
    };
  }, [reducedMotion, isDesktop, isTouch]);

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
    <LazyMotion features={domAnimation}>
      <BrowserRouter>
        <div className="min-h-screen dark-section-bg [.light_&]:bg-[#F4F8FF] relative selection:bg-[#29B6FF]/30">
          {isDesktop && <Preloader />}
          {isDesktop && !reducedMotion && (
            <Suspense fallback={null}>
              <NeuralBackground />
            </Suspense>
          )}
          <CursorGlow />
          <Navbar theme={theme} onToggleTheme={toggleTheme} />
          <AnimatedRoutes />
          <Footer />
          <FloatingActions />
          {mountChat && (
            <Suspense fallback={null}>
              <AskCreativeAiWidget />
            </Suspense>
          )}
        </div>
      </BrowserRouter>
    </LazyMotion>
  );
}

export default App;
