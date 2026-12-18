import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ReactLenis } from 'lenis/react';
import { ThemeProvider } from './context/ThemeContext';
import { BackgroundProvider } from './context/BackgroundContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Background3D from './components/Background3D';
import BackgroundSwitcher from './components/BackgroundSwitcher';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import LearningPortfolio from './pages/LearningPortfolio';
import CVPage from './pages/CVPage';
import Contact from './pages/Contact';
import Photos from './pages/Photos';
import Sandbox from './pages/Sandbox';
import IutGuessr from './features/iut-guessr/IutGuessr';

function App() {
  return (
    <ThemeProvider>
      <BackgroundProvider>
        <ReactLenis root options={{ lerp: 0.08, duration: 1.2, smoothTouch: false }}>
          <Router>
            <ScrollToTop />
            <div className="min-h-screen relative flex flex-col text-inkPrimary print:min-h-0 print:bg-white">
              <div className="grain-overlay" aria-hidden="true" />
              <Background3D />
              <Navbar />
              <main className="w-full flex-grow flex flex-col items-center px-4 sm:px-6 z-10 print:p-0 print:w-full">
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
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <BackgroundSwitcher />
            </div>
          </Router>
        </ReactLenis>
      </BackgroundProvider>
    </ThemeProvider>
  );
}

export default App;
