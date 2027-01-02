import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, X } from 'lucide-react';

export default function PhotoLoginModal({
  isOpen,
  apiAvailable,
  passwordInput,
  loginError,
  loginLoading,
  onPasswordChange,
  onSubmit,
  onRetry,
  onClose,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !loginLoading && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label="Connexion administration"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card-solid w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 border border-borderStrong shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink">
                  Administration
                </p>
                <h2 className="font-display text-2xl font-bold text-inkPrimary mt-0.5">
                  Gérer la Chambre Noire
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-inkMuted hover:text-inkPrimary cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {!apiAvailable ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-bgElevated border border-borderSubtle p-4 text-sm text-inkSecondary space-y-2">
                  <p className="font-medium text-inkPrimary">
                    Mode lecture seule détecté
                  </p>
                  <p className="text-xs leading-relaxed">
                    L’espace de gestion est indisponible sur cet aperçu statique.
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-borderStrong text-xs font-medium text-inkPrimary hover:border-accentPink transition-colors cursor-pointer"
                  >
                    <RefreshCw size={13} />
                    Réessayer
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-xl bg-bgElevated text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                  >
                    Mot de passe
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    placeholder="Mot de passe administrateur"
                    className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                  />
                </div>

                {loginError && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                    {loginError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loginLoading}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="px-4 py-2.5 rounded-xl bg-accentPink text-onAccentPink text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                  >
                    {loginLoading ? 'Vérification...' : 'Se connecter'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
