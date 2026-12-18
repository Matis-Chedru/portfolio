import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { label: 'Accueil', to: '/' },
  { label: 'Projets', to: '/projets' },
  { label: 'Apprentissage', to: '/portfolio-apprentissage' },
  { label: 'Photos', to: '/photographie' },
  { label: 'Jeux', to: '/jeux' },
  { label: 'CV', to: '/cv' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (location.pathname.startsWith('/jeux/')) {
    return null;
  }

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 print:hidden">
      <nav
        aria-label="Navigation principale"
        className="w-full border-b border-borderSubtle backdrop-blur-md transition-colors duration-250"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 82%, transparent)' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-inkPrimary flex items-center gap-2 shrink-0 hover:opacity-90 transition-opacity"
          >
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-accentPink" />
              <span className="w-2 h-2 rounded-full bg-accentGreen" />
            </span>
            <span>Matis Chedru</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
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
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode clair Papier' : 'Passer en mode sombre Nuit'}
              title={theme === 'dark' ? 'Mode clair (Papier)' : 'Mode sombre (Nuit)'}
              className="ml-2 p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode clair Papier' : 'Passer en mode sombre Nuit'}
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkPrimary transition-colors cursor-pointer"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-borderSubtle px-4 py-3 flex flex-col gap-1" style={{ backgroundColor: 'var(--bg-surface-solid)' }}>
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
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
