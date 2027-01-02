import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, MapPin, Pencil, Trash2, X } from 'lucide-react';

export default function PhotoLightbox({
  photo,
  selectedIndex,
  totalCount,
  safelightMode,
  isAdmin,
  onClose,
  onPrev,
  onNext,
  onImageError,
  onEdit,
  onDelete,
}) {
  const touchStartRef = useRef({ x: 0, y: 0 });

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch || totalCount <= 1) return;
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) onNext();
      else onPrev();
    }
  };

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label={photo.title}
        >
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/10 text-white font-mono text-xs">
            {selectedIndex + 1} / {totalCount}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la photo"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>

          {totalCount > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              aria-label="Photo précédente"
              className="absolute left-2 sm:left-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <figure
            className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={photo.src}
              alt={photo.title}
              decoding="async"
              onError={() => onImageError(photo.id)}
              className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-2xl"
              style={
                safelightMode
                  ? { filter: 'grayscale(100%) sepia(100%) hue-rotate(-52deg) saturate(380%) brightness(0.84) contrast(1.18)' }
                  : undefined
              }
            />
            <figcaption className="text-center space-y-1 max-w-2xl px-4">
              <p className="font-display font-bold text-white text-lg">
                {photo.title}
              </p>
              <p className="font-mono text-xs text-white/75 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <span className="text-[#eb77ba]">{photo.format}</span>
                {photo.camera && (
                  <span className="inline-flex items-center gap-1">
                    <Camera size={12} />
                    {photo.camera}
                  </span>
                )}
                {photo.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} />
                    {photo.location}
                  </span>
                )}
              </p>
              {photo.description && (
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed pt-1">
                  {photo.description}
                </p>
              )}
              {isAdmin && (
                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(photo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <Pencil size={12} />
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(photo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-200 text-xs hover:bg-red-500/35 transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                    Supprimer
                  </button>
                </div>
              )}
            </figcaption>
          </figure>

          {totalCount > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              aria-label="Photo suivante"
              className="absolute right-2 sm:right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
