import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { Check, Lock, Sparkles, Waves, X } from 'lucide-react';
import { SECRET_CATALOG, useEasterEggs } from '../context/EasterEggContext';
import { useTheme } from '../context/ThemeContext';

export function SecretToast() {
  const { toast, dismissToast, openSecretsModal } = useEasterEggs();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 z-[95] max-w-xs surface-card-solid border border-accentPink/55 shadow-2xl px-4 py-3 flex items-start gap-3 print:hidden"
    >
      <Sparkles size={16} className="text-accentPink shrink-0 mt-0.5" />
      <div className="space-y-1 min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-wider text-accentPink">
          Secret trouvé · {toast.count}/{toast.total}
        </p>
        <p className="text-sm font-semibold text-inkPrimary leading-snug">{toast.title}</p>
        <button
          type="button"
          onClick={() => {
            dismissToast();
            openSecretsModal();
          }}
          className="text-[11px] font-mono text-accentGreen hover:underline cursor-pointer"
        >
          Voir la liste des secrets
        </button>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Fermer la notification"
        className="text-inkMuted hover:text-inkPrimary cursor-pointer shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function StormPill() {
  const { stormMode, toggleStormMode } = useEasterEggs();
  if (!stormMode) return null;

  return (
    <div className="fixed top-20 left-4 z-[44] flex items-center gap-2.5 px-3.5 py-2 rounded-full border border-accentGreen/55 bg-bgBase/90 backdrop-blur-md shadow-xl print:hidden">
      <Waves size={14} className="text-accentGreen animate-pulse" />
      <span className="font-mono text-[11px] text-inkPrimary">Houle tempête active</span>
      <button
        type="button"
        onClick={toggleStormMode}
        className="px-2 py-0.5 rounded-full bg-bgElevated border border-borderStrong text-[10.5px] font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
      >
        Calmer
      </button>
    </div>
  );
}

function SecretsDialog({ onClose }) {
  const lenis = useLenis();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const {
    unlocked,
    unlockedCount,
    totalSecrets,
    openTerminal,
    openRougail,
    stormMode,
    toggleStormMode,
  } = useEasterEggs();

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lenis, onClose]);

  const handleAction = (id) => {
    if (id === 'gotham') {
      setTheme(theme === 'gotham' ? 'dark' : 'gotham');
      onClose();
      return;
    }
    if (id === 'terminal') {
      onClose();
      openTerminal('');
      return;
    }
    if (id === 'safelight') {
      onClose();
      navigate('/photographie?safelight=1');
      return;
    }
    if (id === 'rougail') {
      onClose();
      openRougail();
      return;
    }
    if (id === 'storm') {
      toggleStormMode();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secrets découverts"
      className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg max-h-[85dvh] rounded-2xl border border-borderStrong shadow-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface-solid)' }}
      >
        <div className="px-5 py-4 border-b border-borderSubtle flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink">
              Journal d&apos;exploration
            </p>
            <h2 className="font-display text-xl font-bold text-inkPrimary">
              Secrets découverts ({unlockedCount}/{totalSecrets})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5">
          {SECRET_CATALOG.map((egg) => {
            const isFound = unlocked.includes(egg.id);
            const hasButton =
              isFound && ['gotham', 'terminal', 'safelight', 'rougail', 'storm'].includes(egg.id);

            return (
              <div
                key={egg.id}
                className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                  isFound
                    ? 'bg-bgElevated/75 border-accentGreen/40'
                    : 'bg-bgElevated/35 border-borderSubtle'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {isFound ? (
                    <Check size={16} className="text-accentGreen shrink-0 mt-0.5" />
                  ) : (
                    <Lock size={15} className="text-inkMuted shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        isFound ? 'text-inkPrimary' : 'text-inkSecondary'
                      }`}
                    >
                      {isFound ? egg.title : 'Secret verrouillé'}
                    </p>
                    {(!isFound || egg.description) && (
                      <p className="text-xs text-inkMuted leading-relaxed">
                        {isFound ? egg.description : `Indice : ${egg.hint}`}
                      </p>
                    )}
                  </div>
                </div>

                {hasButton && (
                  <button
                    type="button"
                    onClick={() => handleAction(egg.id)}
                    className="px-2.5 py-1 rounded-lg border border-borderStrong bg-bgBase text-[11px] font-mono text-inkPrimary hover:border-accentPink shrink-0 cursor-pointer"
                  >
                    {egg.id === 'gotham'
                      ? theme === 'gotham'
                        ? 'Désactiver'
                        : 'Activer'
                      : egg.id === 'storm'
                        ? stormMode
                          ? 'Calmer'
                          : 'Activer'
                        : 'Ouvrir'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SecretsModal() {
  const { secretsModalOpen, closeSecretsModal } = useEasterEggs();
  if (!secretsModalOpen) return null;
  return <SecretsDialog onClose={closeSecretsModal} />;
}
