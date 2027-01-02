import { useMemo } from 'react';
import { ImageOff } from 'lucide-react';
import { formatFrameCode, shortExifLabel } from '../defaultPhotos';

function SprocketRow({ count = 14 }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-2 px-2 sm:px-3 py-1.5 overflow-hidden"
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="h-3 w-4 sm:w-5 rounded-[3px] bg-[#1d191e] border border-white/10 shrink-0"
        />
      ))}
    </div>
  );
}

export default function ContactSheetView({
  photos,
  failedImages,
  safelightMode,
  onSelectIndex,
  onImageError,
}) {
  const contactStrips = useMemo(() => {
    const strips = [];
    for (let i = 0; i < photos.length; i += 4) {
      strips.push({
        stripIndex: Math.floor(i / 4),
        startIndex: i,
        items: photos.slice(i, i + 4),
      });
    }
    return strips;
  }, [photos]);

  return (
    <div
      className={`relative z-10 rounded-2xl border p-4 sm:p-6 space-y-6 transition-all duration-500 ${
        safelightMode
          ? 'bg-[#120303] border-[#ff4d4d]/35 text-[#ffd9d9]'
          : 'bg-[#0b0a0d] border-white/15 text-[#ebe5d8]'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3 font-mono">
        <div className="space-y-0.5">
          <p
            className={`text-xs sm:text-sm font-semibold tracking-wider uppercase ${
              safelightMode ? 'text-[#ff6b5a]' : 'text-[#e09f3e]'
            }`}
          >
            Chambre Noire · Planche contact 35mm
          </p>
          <p className="text-[11px] text-white/55">
            MATIS 400 · NIKON D5300 · FORMAT 24×36
          </p>
        </div>
        <div className="text-[11px] text-white/60 flex items-center gap-3">
          <span>{photos.length} VUE{photos.length > 1 ? 'S' : ''}</span>
          <span>{contactStrips.length} BANDE{contactStrips.length > 1 ? 'S' : ''}</span>
        </div>
      </div>

      <div className="space-y-6">
        {contactStrips.map((strip) => (
          <div
            key={strip.stripIndex}
            className="rounded-xl bg-[#050406] border border-white/10 overflow-hidden shadow-xl"
          >
            <SprocketRow count={16} />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 px-3 sm:px-5 py-2">
              {strip.items.map((photo, localIdx) => {
                const globalIdx = strip.startIndex + localIdx;
                const imgFailed = failedImages.has(photo.id);
                const frameCode = formatFrameCode(globalIdx);

                return (
                  <div key={photo.id} className="space-y-1.5 group">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-widest">
                      <span className={safelightMode ? 'text-[#ff6b5a]' : 'text-[#e09f3e]'}>
                        {frameCode}
                      </span>
                      <span className="text-white/40 truncate max-w-[110px]">
                        {photo.location || photo.format}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectIndex(globalIdx)}
                      className={`block w-full aspect-[4/3] relative overflow-hidden rounded-[3px] border bg-[#121015] cursor-pointer transition-all focus:outline-none focus-visible:ring-2 ${
                        safelightMode
                          ? 'border-[#ff4d4d]/30 hover:border-[#ff4d4d] focus-visible:ring-[#ff4d4d]'
                          : 'border-white/15 hover:border-[#e09f3e]/80 focus-visible:ring-[#e09f3e]'
                      }`}
                    >
                      {imgFailed ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-white/45 p-3">
                          <ImageOff size={20} />
                          <span className="text-[10px] font-mono truncate max-w-full">
                            {photo.title}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={photo.src}
                          alt={photo.title}
                          loading="lazy"
                          decoding="async"
                          onError={() => onImageError(photo.id)}
                          className="w-full h-full object-cover transition-all duration-300 group-hover:scale-[1.03]"
                          style={
                            safelightMode
                              ? { filter: 'grayscale(100%) sepia(100%) hue-rotate(-52deg) saturate(380%) brightness(0.76) contrast(1.22)' }
                              : undefined
                          }
                        />
                      )}

                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-1.5 rounded-[5px] border-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                          safelightMode
                            ? 'border-[#ff5a47]/80'
                            : 'border-[#ff6b4a]/75'
                        }`}
                        style={{ transform: 'rotate(-0.6deg)' }}
                      />
                    </button>

                    <div className="space-y-0.5 font-mono leading-tight">
                      <p className="text-[11px] text-[#ebe5d8] truncate">
                        {photo.title}
                      </p>
                      <p
                        className={`text-[10px] truncate ${
                          safelightMode ? 'text-[#ff8f80]/75' : 'text-[#e09f3e]/80'
                        }`}
                      >
                        {shortExifLabel(photo.camera)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-3 sm:px-5 pt-1 font-mono text-[9px] tracking-[0.22em] uppercase text-white/30">
              <span>MATIS 400</span>
              <span>
                STRIP {String(strip.stripIndex + 1).padStart(2, '0')} · ▷
              </span>
            </div>
            <SprocketRow count={16} />
          </div>
        ))}
      </div>
    </div>
  );
}
