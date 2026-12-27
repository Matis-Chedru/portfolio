import { Link, useLocation } from 'react-router-dom';
import { Compass, FolderGit2, Gamepad2, Home } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  const location = useLocation();
  useDocumentTitle('Page introuvable');

  return (
    <section className="w-full max-w-2xl pt-32 md:pt-40 pb-24 flex flex-col items-center text-center">
      <div className="surface-card w-full p-8 sm:p-10 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accentPink/40 bg-bgElevated font-mono text-xs text-accentPink">
          <Compass size={14} />
          Erreur 404
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary tracking-tight">
            Rien à cette adresse
          </h1>
          <p className="text-sm sm:text-base text-inkSecondary leading-relaxed max-w-md mx-auto">
            La page que vous cherchez n&apos;existe pas ou a été déplacée. Vous pouvez repartir de l&apos;accueil, parcourir mes projets ou lancer une partie d&apos;IUT Guessr.
          </p>
        </div>

        <div className="inline-block max-w-full px-3 py-1.5 rounded-lg border border-borderSubtle bg-bgElevated/70 font-mono text-xs text-inkMuted truncate">
          {location.pathname}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            <Home size={16} />
            Retour à l&apos;accueil
          </Link>
          <Link
            to="/projets"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-borderStrong bg-bgElevated/70 text-inkPrimary font-medium text-sm hover:border-accentGreen/60 transition-colors"
          >
            <FolderGit2 size={16} />
            Voir les projets
          </Link>
          <Link
            to="/jeux/iut-guessr"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-borderSubtle bg-bgElevated/50 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong font-medium text-sm transition-colors"
          >
            <Gamepad2 size={16} />
            IUT Guessr
          </Link>
        </div>
      </div>
    </section>
  );
}
