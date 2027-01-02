import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import { ThemeProvider } from './context/ThemeContext';
import { EasterEggProvider } from './context/EasterEggContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import CommandPalette from './components/CommandPalette';
import GothamOverlay from './components/GothamOverlay';
import SecretTerminalModal from './components/SecretTerminalModal';
import RougailModal from './components/RougailModal';
import SecretsModal, { SecretToast, StormPill } from './components/SecretsModal';
import Home from './pages/Home';

const Background3D = lazy(() => import('./components/Background3D'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const LearningPortfolio = lazy(() => import('./pages/LearningPortfolio'));
const CVPage = lazy(() => import('./pages/CVPage'));
const Contact = lazy(() => import('./pages/Contact'));
const Photos = lazy(() => import('./pages/Photos'));
const Sandbox = lazy(() => import('./pages/Sandbox'));
const IutGuessr = lazy(() => import('./features/iut-guessr/IutGuessr'));
const BlackjackWeb = lazy(() => import('./features/blackjack/BlackjackWeb'));
const Legal = lazy(() => import('./pages/Legal'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full max-w-6xl pt-32 pb-24 flex items-center justify-center"
    >
      <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-borderSubtle bg-bgElevated/70 font-mono text-xs text-inkMuted">
        <span className="w-2 h-2 rounded-full bg-accentGreen animate-pulse" aria-hidden="true" />
        Chargement...
      </div>
    </div>
  );
}

function App() {
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <EasterEggProvider>
          <ReactLenis root options={{ lerp: 0.08, duration: 1.2, smoothTouch: false }}>
            <Router>
              <ScrollToTop />
              <div className="min-h-screen relative flex flex-col text-inkPrimary print:min-h-0 print:bg-white">
                <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-accentGreen focus:text-onAccentGreen focus:font-semibold focus:text-sm focus:shadow-lg print:hidden"
                >
                  Aller au contenu principal
                </a>
                <div className="grain-overlay" aria-hidden="true" />
                <GothamOverlay />
                <Suspense fallback={null}>
                  <Background3D />
                </Suspense>
                <Navbar onOpenCommandPalette={() => setCommandOpen(true)} />
                <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
                <SecretTerminalModal />
                <RougailModal />
                <SecretsModal />
                <SecretToast />
                <StormPill />
                <main
                  id="main-content"
                  tabIndex={-1}
                  className="w-full flex-grow flex flex-col items-center px-4 sm:px-6 z-10 focus:outline-none print:p-0 print:w-full"
                >
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/projets" element={<Projects />} />
                      <Route path="/projets/:slug" element={<ProjectDetail />} />
                      <Route path="/portfolio-apprentissage" element={<LearningPortfolio />} />
                      <Route path="/cv" element={<CVPage />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/photographie" element={<Photos />} />
                      <Route path="/jeux" element={<Sandbox />} />
                      <Route path="/jeux/iut-guessr" element={<IutGuessr />} />
                      <Route path="/jeux/blackjack" element={<BlackjackWeb />} />
                      <Route path="/mentions-legales" element={<Legal />} />
                      <Route path="/admin" element={<Admin />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </main>
                <Footer />
              </div>
            </Router>
          </ReactLenis>
        </EasterEggProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
