import { useLocation } from 'react-router-dom';
import { Aperture, Mountain, Share2 } from 'lucide-react';
import { useBackground } from '../context/BackgroundContext';

const OPTIONS = [
  { id: 'reunion', label: 'La Réunion', Icon: Mountain, accent: 'green' },
  { id: 'constellation', label: 'Graphe 3D', Icon: Share2, accent: 'pink' },
  { id: 'aperture', label: 'Optique 3D', Icon: Aperture, accent: 'green' },
];

export default function BackgroundSwitcher() {
  const location = useLocation();
  const { mode, setMode } = useBackground();

  if (location.pathname === '/photographie' || location.pathname.startsWith('/jeux/')) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label="Choisir l'arrière-plan 3D"
      className="fixed bottom-4 right-4 z-40 print:hidden surface-card !rounded-full p-1 flex items-center gap-1 shadow-lg"
    >
      {OPTIONS.map(({ id, label, Icon, accent }) => {
        const active = mode === id;
        const activeClass =
          accent === 'pink'
            ? 'text-inkPrimary border-accentPink/60 bg-bgElevated'
            : 'text-inkPrimary border-accentGreen/60 bg-bgElevated';
        const iconClass = active
          ? accent === 'pink'
            ? 'text-accentPink'
            : 'text-accentGreen'
          : 'text-inkMuted';

        return (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            aria-pressed={active}
            title={`Fond 3D : ${label}`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              active
                ? activeClass
                : 'text-inkSecondary border-transparent hover:text-inkPrimary hover:bg-bgElevated/60'
            }`}
          >
            <Icon size={13} className={iconClass} aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
