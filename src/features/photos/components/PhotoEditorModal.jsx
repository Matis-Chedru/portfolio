import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { FORMAT_OPTIONS } from '../../../utils/photoExif';

export default function PhotoEditorModal({
  isOpen,
  editingPhoto,
  formState,
  onFormChange,
  batchItems,
  isMultiBatch,
  batchLocation,
  onBatchLocationChange,
  batchFormatOverride,
  onBatchFormatOverrideChange,
  batchDescription,
  onBatchDescriptionChange,
  exifDetected,
  editorError,
  editorSaving,
  uploadProgress,
  fileInputRef,
  onFileChange,
  onRemoveBatchItem,
  onUpdateBatchItemTitle,
  onSubmit,
  onClose,
}) {
  const singlePreviewSrc = batchItems[0]?.previewUrl || editingPhoto?.src || '';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={editingPhoto ? 'Modifier la photo' : 'Ajouter des photos'}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card-solid w-full max-w-xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-borderStrong shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink">
                  {editingPhoto ? 'Édition' : isMultiBatch ? `Lot de ${batchItems.length} photos` : 'Import mobile ou PC'}
                </p>
                <h2 className="font-display text-2xl font-bold text-inkPrimary mt-0.5">
                  {editingPhoto ? 'Modifier la photo' : 'Ajouter des photos'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={editorSaving}
                aria-label="Fermer"
                className="p-2 rounded-lg text-inkMuted hover:text-inkPrimary cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-inkSecondary">
                  {editingPhoto ? 'Image (optionnel pour remplacer)' : 'Photos à importer *'}
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {!isMultiBatch && singlePreviewSrc && (
                    <img
                      src={singlePreviewSrc}
                      alt="Aperçu"
                      className="h-28 w-full sm:w-36 rounded-lg object-cover border border-borderSubtle shrink-0 bg-bgElevated"
                    />
                  )}
                  <label className="flex-1 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-borderStrong bg-bgElevated px-4 py-5 text-center hover:border-accentPink/70 transition-colors cursor-pointer min-h-[112px]">
                    <Upload size={20} className="text-accentPink" />
                    <span className="text-sm font-medium text-inkPrimary">
                      {editingPhoto
                        ? batchItems[0]
                          ? batchItems[0].file.name
                          : 'Choisir une nouvelle image'
                        : batchItems.length > 0
                          ? `${batchItems.length} photo${batchItems.length > 1 ? 's' : ''} sélectionnée${batchItems.length > 1 ? 's' : ''} (changer)`
                          : 'Choisir depuis le téléphone ou l’ordinateur'}
                    </span>
                    <span className="text-[11px] text-inkMuted">
                      {editingPhoto
                        ? 'JPG, PNG, WebP, AVIF, HEIC (20 Mo max)'
                        : 'Une ou plusieurs photos · EXIF détectés automatiquement'}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.heic,.heif"
                      multiple={!editingPhoto}
                      onChange={onFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                {exifDetected && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-mono text-accentGreen">
                    <Sparkles size={13} />
                    Métadonnées EXIF extraites automatiquement
                  </p>
                )}
              </div>

              {isMultiBatch ? (
                <div className="space-y-4">
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {batchItems.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-bgElevated border border-borderSubtle"
                      >
                        <img
                          src={item.previewUrl}
                          alt={item.title}
                          className="h-14 w-14 rounded-lg object-cover shrink-0 border border-borderSubtle"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            type="text"
                            value={item.title}
                            disabled={editorSaving || item.status === 'done'}
                            onChange={(e) => onUpdateBatchItemTitle(item.key, e.target.value)}
                            aria-label="Titre de la photo"
                            className="w-full rounded-lg bg-bgBase border border-borderSubtle px-2.5 py-1 text-xs font-medium text-inkPrimary focus:outline-none focus:border-accentPink"
                          />
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-inkMuted">
                            <span className="text-accentPink">
                              {batchFormatOverride === 'auto' ? item.format : batchFormatOverride}
                            </span>
                            {item.camera && <span className="truncate">{item.camera}</span>}
                          </div>
                          {item.error && (
                            <p className="text-[11px] text-red-600 dark:text-red-400">
                              {item.error}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0">
                          {item.status === 'uploading' ? (
                            <Loader2 size={16} className="animate-spin text-accentPink" />
                          ) : item.status === 'done' ? (
                            <CheckCircle2 size={16} className="text-accentGreen" />
                          ) : (
                            <button
                              type="button"
                              onClick={() => onRemoveBatchItem(item.key)}
                              disabled={editorSaving}
                              aria-label={`Retirer ${item.title}`}
                              className="p-1.5 rounded-lg text-inkMuted hover:text-inkPrimary cursor-pointer"
                            >
                              <X size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label
                        htmlFor="batch-location"
                        className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                      >
                        Lieu commun (optionnel)
                      </label>
                      <input
                        id="batch-location"
                        type="text"
                        value={batchLocation}
                        disabled={editorSaving}
                        onChange={(e) => onBatchLocationChange(e.target.value)}
                        placeholder="Ex. La Réunion, Montpellier"
                        className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="batch-format"
                        className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                      >
                        Format
                      </label>
                      <select
                        id="batch-format"
                        value={batchFormatOverride}
                        disabled={editorSaving}
                        onChange={(e) => onBatchFormatOverrideChange(e.target.value)}
                        className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary focus:outline-none focus:border-accentPink"
                      >
                        <option value="auto">Automatique (EXIF)</option>
                        {FORMAT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            Tout forcer en {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="batch-description"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Description commune (optionnel)
                    </label>
                    <input
                      id="batch-description"
                      type="text"
                      value={batchDescription}
                      disabled={editorSaving}
                      onChange={(e) => onBatchDescriptionChange(e.target.value)}
                      placeholder="Ex. Balade photo en fin de journée"
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                    />
                  </div>

                  {editorSaving && uploadProgress.total > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono text-inkSecondary">
                        <span>
                          Upload {uploadProgress.current} / {uploadProgress.total}...
                        </span>
                        <span>
                          {Math.round((uploadProgress.current / uploadProgress.total) * 100)} %
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-bgElevated overflow-hidden border border-borderSubtle">
                        <div
                          className="h-full bg-accentPink transition-all duration-300"
                          style={{
                            width: `${Math.round(
                              (uploadProgress.current / uploadProgress.total) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="photo-title"
                        className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                      >
                        Titre *
                      </label>
                      <input
                        id="photo-title"
                        type="text"
                        required
                        maxLength={120}
                        value={formState.title}
                        onChange={(e) => onFormChange({ ...formState, title: e.target.value })}
                        placeholder="Ex. Coucher de soleil à Saint-Leu"
                        className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="photo-format"
                        className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                      >
                        Format
                      </label>
                      <select
                        id="photo-format"
                        value={formState.format}
                        onChange={(e) => onFormChange({ ...formState, format: e.target.value })}
                        className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary focus:outline-none focus:border-accentPink"
                      >
                        {FORMAT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="photo-camera"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Appareil &amp; EXIF
                    </label>
                    <input
                      id="photo-camera"
                      type="text"
                      maxLength={180}
                      value={formState.camera}
                      onChange={(e) => onFormChange({ ...formState, camera: e.target.value })}
                      placeholder="Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 100"
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="photo-location"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Lieu
                    </label>
                    <input
                      id="photo-location"
                      type="text"
                      maxLength={120}
                      value={formState.location}
                      onChange={(e) => onFormChange({ ...formState, location: e.target.value })}
                      placeholder="La Réunion, Montpellier..."
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="photo-description"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Description
                    </label>
                    <textarea
                      id="photo-description"
                      rows={3}
                      maxLength={600}
                      value={formState.description}
                      onChange={(e) => onFormChange({ ...formState, description: e.target.value })}
                      placeholder="Quelques mots sur le contexte ou la prise de vue..."
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink resize-none"
                    />
                  </div>
                </>
              )}

              {editorError && (
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                  {editorError}
                </p>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={editorSaving}
                  className="w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={editorSaving}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl bg-accentPink text-onAccentPink text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                >
                  {editorSaving && <Loader2 size={14} className="animate-spin" />}
                  {editorSaving
                    ? isMultiBatch
                      ? `Upload ${uploadProgress.current} / ${uploadProgress.total}...`
                      : 'Enregistrement...'
                    : editingPhoto
                      ? 'Enregistrer les modifications'
                      : isMultiBatch
                        ? `Publier les ${batchItems.length} photos`
                        : 'Publier la photo'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
