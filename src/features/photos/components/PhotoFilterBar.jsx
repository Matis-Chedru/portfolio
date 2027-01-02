import { Film, LayoutGrid, MapPin } from 'lucide-react';

export default function PhotoFilterBar({
  visibleFormats,
  activeFormat,
  onSelectFormat,
  availableLocations,
  activeLocation,
  onToggleLocation,
  viewMode,
  onChangeViewMode,
  filteredCount,
  totalCount,
  isFiltered,
  onResetFilters,
}) {
  return (
    <div className="mb-7 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {visibleFormats.length > 1 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par format">
            {visibleFormats.map((fmt) => {
              const pressed = activeFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => onSelectFormat(fmt)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
                    pressed
                      ? 'bg-accentPink text-onAccentPink border-accentPink font-semibold'
                      : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:border-borderStrong hover:text-inkPrimary'
                  }`}
                >
                  {fmt}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 ml-auto">
          <div
            className="inline-flex items-center p-1 rounded-xl border border-borderSubtle bg-bgElevated/70"
            role="group"
            aria-label="Mode d'affichage de la galerie"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => onChangeViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-inkPrimary text-bgBase font-semibold'
                  : 'text-inkSecondary hover:text-inkPrimary'
              }`}
            >
              <LayoutGrid size={13} />
              Grille
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'contact'}
              onClick={() => onChangeViewMode('contact')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                viewMode === 'contact'
                  ? 'bg-inkPrimary text-bgBase font-semibold'
                  : 'text-inkSecondary hover:text-inkPrimary'
              }`}
            >
              <Film size={13} />
              Planche contact 35mm
            </button>
          </div>

          <span className="font-mono text-xs text-inkMuted">
            {filteredCount} cliché{filteredCount > 1 ? 's' : ''}
            {isFiltered ? ` sur ${totalCount}` : ''}
          </span>
        </div>
      </div>

      {availableLocations.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrer par lieu">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-inkMuted mr-1">
            <MapPin size={12} className="text-accentGreen" />
            Lieux
          </span>
          {availableLocations.map((loc) => {
            const pressed = activeLocation === loc;
            return (
              <button
                key={loc}
                type="button"
                aria-pressed={pressed}
                onClick={() => onToggleLocation(loc)}
                className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer border ${
                  pressed
                    ? 'bg-accentGreen text-onAccentGreen border-accentGreen font-semibold'
                    : 'bg-bgElevated/50 text-inkSecondary border-borderSubtle hover:border-accentGreen/60 hover:text-inkPrimary'
                }`}
              >
                {loc}
              </button>
            );
          })}
          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="ml-1 px-2.5 py-1 rounded-full text-[11px] font-mono text-inkMuted hover:text-inkPrimary underline cursor-pointer"
            >
              Réinitialiser
            </button>
          )}
        </div>
      )}
    </div>
  );
}
