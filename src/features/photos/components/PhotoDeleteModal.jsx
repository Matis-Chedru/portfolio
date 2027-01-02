import { AnimatePresence, motion } from 'framer-motion';

export default function PhotoDeleteModal({
  target,
  loading,
  error,
  onCancel,
  onConfirm,
}) {
  return (
    <AnimatePresence>
      {target && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !loading && onCancel()}
          role="dialog"
          aria-modal="true"
          aria-label="Confirmer la suppression"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card-solid w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 border border-borderStrong shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3.5">
              <img
                src={target.src}
                alt={target.title}
                className="h-16 w-16 rounded-lg object-cover border border-borderSubtle shrink-0"
              />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-inkPrimary">
                  Supprimer « {target.title} » ?
                </h2>
                <p className="text-xs text-inkSecondary leading-relaxed">
                  {target.is_uploaded === 1
                    ? 'Cette photo sera retirée de la base SQLite et son fichier téléversé sera effacé du serveur.'
                    : 'Cette photo sera retirée de la galerie SQLite (le fichier statique d’origine reste intact).'}
                </p>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {loading ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
