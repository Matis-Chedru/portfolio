import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ImageOff, Pencil, Trash2 } from 'lucide-react';

export default function PhotoGridView({
  photos,
  allPhotos,
  failedImages,
  safelightMode,
  isAdmin,
  isFiltered,
  reorderingId,
  onSelectIndex,
  onImageError,
  onMovePhoto,
  onEditPhoto,
  onDeletePhoto,
}) {
  return (
    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {photos.map((photo, index) => {
        const imgFailed = failedImages.has(photo.id);
        const fullIndex = allPhotos.findIndex((p) => p.id === photo.id);

        return (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(index * 0.025, 0.25) }}
            className="relative group overflow-hidden rounded-xl bg-bgElevated border border-borderSubtle hover:border-accentPink/60 transition-colors aspect-[4/3]"
          >
            <button
              type="button"
              onClick={() => onSelectIndex(index)}
              className="block w-full h-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accentPink"
            >
              {imgFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-inkMuted bg-bgElevated">
                  <ImageOff size={28} />
                  <span className="text-xs font-mono text-center">{photo.title}</span>
                </div>
              ) : (
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  onError={() => onImageError(photo.id)}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                  style={
                    safelightMode
                      ? { filter: 'grayscale(100%) sepia(100%) hue-rotate(-52deg) saturate(380%) brightness(0.76) contrast(1.22)' }
                      : undefined
                  }
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#110e15]/90 via-[#110e15]/35 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5">
                <h2 className="font-display text-white font-bold text-base sm:text-lg leading-snug">
                  {photo.title}
                </h2>
                <p className="text-[#eb77ba] font-mono text-[11px] uppercase tracking-wider mt-0.5">
                  {photo.format}
                  {photo.location ? ` · ${photo.location}` : ''}
                </p>
                {photo.camera && (
                  <p className="text-[#d6d0e0] text-xs mt-1 hidden sm:block truncate">
                    {photo.camera}
                  </p>
                )}
                {photo.description && (
                  <p className="text-[#bdb6c8] text-xs mt-1 hidden sm:line-clamp-2">
                    {photo.description}
                  </p>
                )}
              </div>
            </button>

            {isAdmin && (
              <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                {!isFiltered && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMovePhoto(photo.id, -1);
                      }}
                      disabled={fullIndex <= 0 || reorderingId !== null}
                      aria-label={`Déplacer ${photo.title} avant`}
                      title="Déplacer avant"
                      className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-[#6be140] hover:text-[#6be140] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMovePhoto(photo.id, 1);
                      }}
                      disabled={fullIndex >= allPhotos.length - 1 || reorderingId !== null}
                      aria-label={`Déplacer ${photo.title} après`}
                      title="Déplacer après"
                      className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-[#6be140] hover:text-[#6be140] disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditPhoto(photo);
                  }}
                  aria-label={`Modifier ${photo.title}`}
                  title="Modifier"
                  className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-[#eb77ba] hover:text-[#eb77ba] transition-colors cursor-pointer"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePhoto(photo);
                  }}
                  aria-label={`Supprimer ${photo.title}`}
                  title="Supprimer"
                  className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-red-400 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
