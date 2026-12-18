import { Link, useLocation } from 'react-router-dom';
import { Mail, Server } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { profileData } from '../data/profile';

export default function Footer() {
  const location = useLocation();

  if (location.pathname.startsWith('/jeux/')) {
    return null;
  }

  return (
    <footer className="w-full border-t border-borderSubtle relative z-10 print:hidden mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="font-display font-bold text-inkPrimary flex items-center gap-2">
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-accentPink" />
              <span className="w-2 h-2 rounded-full bg-accentGreen" />
            </span>
            <span>{profileData.identity.fullName}</span>
          </div>
          <p className="text-xs text-inkMuted flex items-center gap-1.5">
            <Server size={13} className="text-accentGreen shrink-0" />
            <span>Auto-hébergé sur Raspberry Pi (Docker, Nginx & GitHub Actions)</span>
          </p>
        </div>

        <nav aria-label="Liens de pied de page" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-inkSecondary">
          <Link to="/projets" className="hover:text-inkPrimary transition-colors">Projets</Link>
          <Link to="/portfolio-apprentissage" className="hover:text-inkPrimary transition-colors">Apprentissage</Link>
          <Link to="/cv" className="hover:text-inkPrimary transition-colors">CV</Link>
          <Link to="/contact" className="hover:text-inkPrimary transition-colors">Contact</Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={profileData.identity.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Profil GitHub"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
          >
            <GithubIcon size={16} />
          </a>
          <a
            href={profileData.identity.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Profil LinkedIn"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
          >
            <LinkedinIcon size={16} />
          </a>
          <a
            href={`mailto:${profileData.identity.email}`}
            aria-label="Envoyer un email"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
          >
            <Mail size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
