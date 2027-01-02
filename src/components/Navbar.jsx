import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useEasterEggs } from '../context/EasterEggContext';

const navLinks = [
  { label: 'Accueil', to: '/' },
  { label: 'Projets', to: '/projets' },
  { label: 'Apprentissage', to: '/portfolio-apprentissage' },
  { label: 'Photos', to: '/photographie' },
  { label: 'Jeux', to: '/jeux' },
  { label: 'CV', to: '/cv' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar({ onOpenCommandPalette }) {
  const location = useLocation();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { unlockEgg } = useEasterEggs();
  const [openPath, setOpenPath] = useState(null);
  const logoClicksRef = useRef([]);

  const mobileOpen = openPath === location.pathname;
  const themeAriaLabel =
    theme === 'gotham'
      ? 'Quitter le mode Gotham'
      : theme === 'dark'
        ? 'Passer en mode clair Papier'
        : 'Passer en mode sombre Nuit';
  const themeTitle =
    theme === 'gotham'
      ? 'Quitter le mode Gotham'
      : theme === 'dark'
        ? 'Mode clair (Papier)'
        : 'Mode sombre (Nuit)';

  const handleLogoClick = (e) => {
    closeMobile();
    const now = e?.timeStamp ?? 0;
    const recent = logoClicksRef.current.filter((ts) => now - ts < 3000);
    recent.push(now);
    logoClicksRef.current = recent;
    if (recent.length >= 5) {
      logoClicksRef.current = [];
      const next = theme === 'gotham' ? 'dark' : 'gotham';
      setTheme(next);
      if (next === 'gotham') {
        unlockEgg('gotham');
      }
    }
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenPath(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  if (location.pathname.startsWith('/jeux/')) {
    return null;
  }

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const toggleMobile = () => {
    setOpenPath((prev) => (prev === location.pathname ? null : location.pathname));
  };

  const closeMobile = () => {
    setOpenPath(null);
  };

  const handleOpenSearch = () => {
    closeMobile();
    onOpenCommandPalette?.();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 print:hidden">
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobile}
          className="fixed inset-0 top-16 bg-black/45 backdrop-blur-[2px] md:hidden"
        />
      )}

      <nav
        aria-label="Navigation principale"
        className="relative w-full border-b border-borderSubtle backdrop-blur-md transition-colors duration-300"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 82%, transparent)' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={handleLogoClick}
            className="font-display text-lg font-bold tracking-tight text-inkPrimary flex items-center gap-2 shrink-0 hover:opacity-90 transition-opacity"
          >
            {theme === 'gotham' ? (
              <svg
                viewBox="0 0 100 100"
                className="w-6 h-6 shrink-0"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="92" height="92" rx="22" fill="#0d0f17" stroke="#f5c518" strokeWidth="5" />
                <path
                  d="M 50 39.44 L 52.58 39.44 L 54.73 29.84 L 56.45 42.8 C 61.61 41.84, 66.34 37.52, 70.64 33.2 C 77.52 34.64, 85.26 39.44, 93 45.2 C 85.69 48.56, 80.55 53.84, 78.38 61 C 72.36 55.76, 65.91 55.28, 61.61 62.96 C 57.74 58.64, 53.44 61.52, 50 70.16 C 46.56 61.52, 42.26 58.64, 38.39 62.96 C 34.09 55.28, 27.64 55.76, 21.62 61 C 19.47 53.84, 14.31 48.56, 7 45.2 C 14.74 39.44, 22.48 34.64, 29.36 33.2 C 33.66 37.52, 38.39 41.84, 43.55 42.8 L 45.27 29.84 L 47.42 39.44 Z"
                  fill="#f5c518"
                />
              </svg>
            ) : (
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-accentPink" />
                <span className="w-2 h-2 rounded-full bg-accentGreen" />
              </span>
            )}
            <span>Matis Chedru</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'text-inkPrimary bg-bgElevated border border-borderStrong'
                      : 'text-inkSecondary hover:text-inkPrimary hover:bg-bgElevated/60 border border-transparent'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Rechercher sur le site (Ctrl+K)"
              title="Rechercher (Ctrl+K)"
              className="ml-2 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search size={14} className="shrink-0" />
              <kbd className="font-mono text-[11px] text-inkMuted leading-none whitespace-nowrap">Ctrl K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeAriaLabel}
              title={themeTitle}
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Rechercher sur le site"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer"
            >
              <Search size={17} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeAriaLabel}
              title={themeTitle}
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              onClick={toggleMobile}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkPrimary transition-colors cursor-pointer"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="md:hidden border-t border-borderSubtle px-4 py-3 flex flex-col gap-1 shadow-xl"
            style={{ backgroundColor: 'var(--bg-surface-solid)' }}
          >
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMobile}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'text-inkPrimary bg-bgElevated border border-borderStrong'
                      : 'text-inkSecondary hover:text-inkPrimary hover:bg-bgElevated/60 border border-transparent'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
}
