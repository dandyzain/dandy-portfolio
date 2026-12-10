import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import SectionRail from './components/SectionRail';
import SectionPills from './components/SectionPills';
import MobileContactBar from './components/MobileContactBar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Projects from './components/Projects';
import EducationCerts from './components/EducationCerts';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import PrintableCVModal from './components/PrintableCVModal';
import NotFound from './components/NotFound';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { MotionProvider } from './context/MotionContext';
import { ProjectFilterProvider } from './context/ProjectFilterContext';
import { ToastProvider } from './components/ui/Toast';
import { useCopy } from './hooks/useCopy';
import { allProjects } from './hooks/useProjects';
import { parseRoute } from './lib/projectUrl';
import { track } from './lib/analytics';

// Loaded on first use, so the command palette and cmdk stay out of the first load.
const CommandPalette = lazy(() => import('./components/CommandPalette'));

// Known routes: /, /id/, /work/<slug>, /id/work/<slug> (with a real slug).
const isKnownRoute = () => {
  const route = parseRoute();
  if (!route) return false;
  return !route.slug || allProjects.some((p) => p.slug === route.slug);
};

function PortfolioContent() {
  const [isCVModalOpen, setIsCVModalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { ui } = useCopy();
  const openCV = () => {
    setIsCVModalOpen(true);
    track('cv_open');
  };

  // Ctrl+K / Cmd+K opens and closes the command palette. It stays shut while another dialog is open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key?.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      if (!paletteOpen && document.querySelector('[aria-modal="true"]')) return;
      e.preventDefault();
      setPaletteOpen((open) => !open);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [paletteOpen]);

  if (!isKnownRoute()) return <NotFound />;

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a href="#main" className="skip-link">
        {ui.common.skipToContent}
      </a>

      <Navbar onOpenCVModal={openCV} onOpenPalette={() => setPaletteOpen(true)} />
      <SectionRail />
      <SectionPills />

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero onOpenCVModal={openCV} />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Testimonials />
        <EducationCerts />
        <Contact onOpenCVModal={openCV} />
      </main>

      <Footer />
      <MobileContactBar onOpenCVModal={openCV} />

      <PrintableCVModal isOpen={isCVModalOpen} onClose={() => setIsCVModalOpen(false)} />

      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette onClose={() => setPaletteOpen(false)} onOpenCV={openCV} />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <MotionProvider>
          <LanguageProvider>
            <ToastProvider>
              <ProjectFilterProvider>
                <PortfolioContent />
                <Analytics />
              </ProjectFilterProvider>
            </ToastProvider>
          </LanguageProvider>
        </MotionProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
