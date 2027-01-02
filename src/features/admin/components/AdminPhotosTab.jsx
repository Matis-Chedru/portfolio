import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FORMAT_OPTIONS } from '../../../utils/photoExif';

export default function AdminPhotosTab({
  photos,
  photosLoading,
  reorderingId,
  confirmDeletePhotoId,
  deletingPhotoId,
  uploadQueue,
  sharedLocation,
  sharedFormat,
  uploadingBatch,
  uploadProgress,
  uploadError,
  fileInputRef,
  onSelectFiles,
  onRemoveQueueItem,
  onUpdateQueueTitle,
  onClearQueue,
  onSharedLocationChange,
  onSharedFormatChange,
  onUploadBatch,
  onRefreshPhotos,
  onMovePhoto,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-inkPrimary">
              Import rapide (mobile &amp; PC)
            </h2>
            <p className="text-xs text-inkSecondary mt-0.5">
              Sélectionne une ou plusieurs photos depuis ta pellicule : l’appareil et les réglages EXIF sont remplis automatiquement.
            </p>
          </div>
          <Link
            to="/photographie"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-accentPink hover:underline"
          >
            Ouvrir /photographie
            <ExternalLink size={12} />
          </Link>
        </div>

        <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-borderStrong bg-bgElevated/80 px-4 py-6 text-center hover:border-accentPink/70 transition-colors cursor-pointer">
          <Upload size={22} className="text-accentPink" />
          <span className="text-sm font-medium text-inkPrimary">
            Appuyer pour choisir une ou plusieurs photos
          </span>
          <span className="text-xs text-inkMuted">
            JPG, PNG, WebP, AVIF ou HEIC · 20 Mo max par fichier
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.heic,.heif"
            multiple
            onChange={onSelectFiles}
            className="sr-only"
          />
        </label>

        {uploadQueue.length > 0 && (
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-mono text-accentGreen">
                <Sparkles size={13} />
                {uploadQueue.length} photo{uploadQueue.length > 1 ? 's' : ''} prête{uploadQueue.length > 1 ? 's' : ''}
              </p>
              <button
                type="button"
                disabled={uploadingBatch}
                onClick={onClearQueue}
                className="text-xs font-mono text-inkMuted hover:text-inkPrimary cursor-pointer"
              >
                Tout vider
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {uploadQueue.map((item) => (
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
                      disabled={uploadingBatch || item.status === 'done'}
                      onChange={(e) => onUpdateQueueTitle(item.key, e.target.value)}
                      aria-label="Titre de la photo"
                      className="w-full rounded-lg bg-bgBase border border-borderSubtle px-2.5 py-1 text-xs font-medium text-inkPrimary focus:outline-none focus:border-accentPink"
                    />
                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-inkMuted">
                      <span className="text-accentPink">
                        {sharedFormat === 'auto' ? item.format : sharedFormat}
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
                        disabled={uploadingBatch}
                        onClick={() => onRemoveQueueItem(item.key)}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                  Lieu (optionnel)
                </span>
                <input
                  type="text"
                  value={sharedLocation}
                  disabled={uploadingBatch}
                  onChange={(e) => onSharedLocationChange(e.target.value)}
                  placeholder="La Réunion, Montpellier..."
                  className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                  Format
                </span>
                <select
                  value={sharedFormat}
                  disabled={uploadingBatch}
                  onChange={(e) => onSharedFormatChange(e.target.value)}
                  className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary focus:outline-none focus:border-accentPink"
                >
                  <option value="auto">Automatique (EXIF)</option>
                  {FORMAT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {uploadingBatch && uploadProgress.total > 0 && (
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

            <button
              type="button"
              onClick={onUploadBatch}
              disabled={uploadingBatch}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accentPink text-onAccentPink font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              {uploadingBatch ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Upload {uploadProgress.current} / {uploadProgress.total}...
                </>
              ) : (
                <>
                  <Upload size={15} />
                  Publier {uploadQueue.length} photo{uploadQueue.length > 1 ? 's' : ''}
                </>
              )}
            </button>
          </div>
        )}

        {uploadError && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">
            {uploadError}
          </p>
        )}
      </div>

      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-inkPrimary">
            Galerie actuelle ({photos.length})
          </h2>
          <button
            type="button"
            onClick={onRefreshPhotos}
            disabled={photosLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderStrong text-xs font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
          >
            <RefreshCw size={12} className={photosLoading ? 'animate-spin' : ''} />
            Actualiser
          </button>
        </div>

        {photos.length === 0 ? (
          <p className="text-sm text-inkMuted py-6 text-center">
            Aucune photo en base pour le moment.
          </p>
        ) : (
          <div className="divide-y divide-borderSubtle">
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-inkMuted w-6 text-right shrink-0">
                    {idx + 1}
                  </span>
                  <img
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-16 rounded-lg object-cover border border-borderSubtle shrink-0 bg-bgElevated"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-inkPrimary truncate">
                      {photo.title}
                    </p>
                    <p className="text-xs font-mono text-inkMuted flex flex-wrap items-center gap-x-2">
                      <span className="text-accentPink">{photo.format}</span>
                      {photo.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={11} />
                          {photo.location}
                        </span>
                      )}
                      {photo.camera && (
                        <span className="hidden md:inline-flex items-center gap-1 truncate max-w-xs">
                          <Camera size={11} />
                          {photo.camera}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onMovePhoto(photo.id, -1)}
                    disabled={idx === 0 || reorderingId !== null}
                    aria-label={`Monter ${photo.title}`}
                    title="Monter"
                    className="p-2 rounded-lg bg-bgElevated border border-borderSubtle text-inkSecondary hover:text-inkPrimary hover:border-accentGreen disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMovePhoto(photo.id, 1)}
                    disabled={idx === photos.length - 1 || reorderingId !== null}
                    aria-label={`Descendre ${photo.title}`}
                    title="Descendre"
                    className="p-2 rounded-lg bg-bgElevated border border-borderSubtle text-inkSecondary hover:text-inkPrimary hover:border-accentGreen disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    <ArrowDown size={14} />
                  </button>

                  {confirmDeletePhotoId === photo.id ? (
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        disabled={deletingPhotoId === photo.id}
                        onClick={() => onConfirmDelete(photo)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={onCancelDelete}
                        className="px-2 py-1.5 rounded-lg bg-bgElevated text-xs text-inkSecondary hover:text-inkPrimary cursor-pointer"
                      >
                        Non
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestDelete(photo.id)}
                      aria-label={`Supprimer ${photo.title}`}
                      title="Supprimer"
                      className="p-2 rounded-lg bg-bgElevated border border-borderSubtle text-inkSecondary hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/50 transition-colors cursor-pointer ml-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
