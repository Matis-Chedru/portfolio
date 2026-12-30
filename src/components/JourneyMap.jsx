import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

const MAP_W = 820;
const MAP_H = 380;

function project(lon, lat) {
  const x = ((lon + 135) / 290) * MAP_W;
  const y = ((72 - lat) / 128) * MAP_H;
  return [x, y];
}

function toPolyPath(coords) {
  return (
    coords
      .map(([lon, lat], i) => {
        const [x, y] = project(lon, lat);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ') + ' Z'
  );
}

// Simplified recognizable continent silhouettes ([lon, lat])
const CONTINENTS = [
  // North America + Greenland
  [
    [-130, 56], [-125, 65], [-108, 69], [-90, 68], [-82, 62], [-77, 56], [-64, 59],
    [-55, 52], [-60, 46], [-70, 42], [-76, 35], [-81, 25], [-84, 29], [-91, 29],
    [-97, 26], [-96, 19], [-88, 21], [-83, 10], [-78, 8], [-85, 11], [-94, 15],
    [-105, 20], [-112, 31], [-117, 32], [-122, 37], [-125, 49], [-130, 56],
  ],
  [
    [-56, 70], [-42, 72], [-20, 72], [-24, 65], [-44, 60], [-52, 64],
  ],
  // South America
  [
    [-78, 9], [-68, 11], [-60, 8], [-50, 1], [-35, -6], [-38, -14], [-42, -23],
    [-52, -33], [-60, -40], [-68, -52], [-73, -46], [-72, -30], [-70, -18],
    [-80, -4], [-78, 4],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [6, 60],
    [14, 67], [28, 70], [40, 66], [34, 58], [30, 50], [28, 45], [24, 38],
    [18, 40], [13, 44], [6, 43], [-1, 37], [-9, 37],
  ],
  // UK
  [
    [-6, 50], [-4, 58], [1, 57], [2, 51], [-4, 50],
  ],
  // Africa
  [
    [-17, 15], [-16, 21], [-9, 32], [1, 36], [10, 37], [15, 32], [25, 31],
    [33, 31], [43, 12], [51, 11], [48, 4], [41, -4], [40, -15], [35, -25],
    [28, -33], [19, -34], [14, -22], [12, -6], [8, 4], [0, 5], [-8, 5], [-14, 10],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [48, -13], [44, -18],
  ],
  // Asia
  [
    [30, 50], [34, 58], [40, 66], [62, 70], [95, 72], [130, 70], [152, 65],
    [142, 54], [135, 44], [129, 35], [122, 39], [121, 31], [114, 22], [108, 20],
    [109, 12], [104, 10], [100, 13], [103, 2], [99, 8], [96, 17], [90, 22],
    [82, 16], [77, 8], [72, 20], [66, 25], [56, 26], [52, 16], [44, 13],
    [36, 28], [35, 36], [28, 41], [30, 50],
  ],
  // Japan + Indonesia simplified
  [
    [131, 33], [136, 36], [141, 41], [144, 43], [139, 35], [133, 32],
  ],
  [
    [96, 4], [105, -6], [116, -8], [115, -6], [106, -4], [99, 3],
  ],
  [
    [110, 1], [118, 5], [117, -3], [110, -2],
  ],
  // Australia
  [
    [114, -22], [124, -16], [136, -12], [142, -11], [150, -22], [153, -29],
    [148, -37], [139, -35], [128, -32], [115, -34], [113, -26],
  ],
];

const JOURNEY_STOPS = [
  {
    id: 'reunion-1',
    step: '01',
    period: '2016 - Juin 2019',
    place: 'La Réunion',
    coordsLabel: '21.1°S · 55.5°E',
    lon: 55.5,
    lat: -21.1,
    tag: 'Collège',
    title: 'Début du collège sur l’île',
    text: "J'ai commencé le collège à La Réunion en 2016, avant de préparer le départ pour l'Asie en fin de 4e.",
    photo: '/photos/thumbs/west-coast.webp',
    photoAlt: 'Côte ouest de La Réunion',
  },
  {
    id: 'cambodge',
    step: '02',
    period: 'Juin 2019 - 2021',
    place: 'Kampot, Cambodge',
    coordsLabel: '10.6°N · 104.2°E',
    lon: 104.2,
    lat: 10.6,
    tag: 'CNED & boulangerie',
    title: '3e et début du lycée à distance',
    text: "Départ en juin 2019 au Cambodge. J'ai suivi la 3e et le début du lycée via le CNED, ce qui m'a vite appris à m'organiser seul. J'y ai aussi travaillé en boulangerie à Kampot en 2021.",
    photo: '/photos/thumbs/golden-horizon.webp',
    photoAlt: 'Horizon doré au coucher du soleil',
  },
  {
    id: 'reunion-2',
    step: '03',
    period: '2021 - Juil. 2024',
    place: 'La Réunion',
    coordsLabel: '21.1°S · 55.5°E',
    lon: 55.5,
    lat: -21.1,
    tag: 'Bac STI2D & BTS SIO',
    title: 'Retour à l’île et anecdote de rentrée',
    text: "À la base, j'étais inscrit en 2nde Pro SN pour faire de l'info. À la rentrée, l'école s'est trompée (plus de place) et m'a placé directement en 1re STI2D SIN : j'ai donc sauté une classe sans redoubler. Bac mention Bien en 2023, puis un semestre de BTS SIO pendant que je préparais mon départ au Canada avec la Région Réunion.",
    photo: '/photos/thumbs/paragliding-sunset.webp',
    photoAlt: 'Parapente au coucher du soleil à La Réunion',
  },
  {
    id: 'quebec',
    step: '04',
    period: 'Août 2024 - 2025',
    place: 'Saint-Georges, Québec',
    coordsLabel: '46.1°N · 70.7°W',
    lon: -70.7,
    lat: 46.1,
    tag: 'DEC Informatique',
    title: 'Un an au Cégep Beauce-Appalaches',
    text: "Arrivée en août 2024 pour une première année de DEC Informatique (C#, bases de données) en parallèle de plusieurs jobs étudiants. Entre les changements des lois d'immigration et le contexte politique nord-américain, j'ai préféré ne pas risquer 3 ans pour un diplôme incertain en France.",
    photo: '/photos/thumbs/silhouette-branches.webp',
    photoAlt: 'Silhouettes de branches au crépuscule',
  },
  {
    id: 'montpellier',
    step: '05',
    period: '2025 - Aujourd’hui',
    place: 'Montpellier, France',
    coordsLabel: '43.6°N · 3.9°E',
    lon: 3.9,
    lat: 43.6,
    tag: 'BUT Informatique',
    title: 'IUT de Montpellier-Sète (RACDV)',
    text: "Rentrée 2025 en BUT Informatique parcours RACDV. Je suis aujourd'hui en 2e année, j'héberge mes projets sous Docker sur un Raspberry Pi et je cherche un stage dès avril 2027.",
    photo: '/photos/thumbs/waves-cliff.webp',
    photoAlt: 'Vagues contre les falaises côtières',
  },
];

function arcPath(from, to, bend = -0.24) {
  const [x1, y1] = project(from.lon, from.lat);
  const [x2, y2] = project(to.lon, to.lat);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const cx = mx - dy * bend;
  const cy = my + dx * bend - Math.min(48, dist * 0.14);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const UNIQUE_PINS = [
  { key: 'reunion', lon: 55.5, lat: -21.1, label: 'La Réunion', stepIndices: [0, 2], dx: 10, dy: 4, anchor: 'start' },
  { key: 'cambodge', lon: 104.2, lat: 10.6, label: 'Kampot', stepIndices: [1], dx: 10, dy: -6, anchor: 'start' },
  { key: 'quebec', lon: -70.7, lat: 46.1, label: 'Québec', stepIndices: [3], dx: 0, dy: -12, anchor: 'middle' },
  { key: 'montpellier', lon: 3.9, lat: 43.6, label: 'Montpellier', stepIndices: [4], dx: 10, dy: -8, anchor: 'start' },
];

export default function JourneyMap() {
  const [activeIndex, setActiveIndex] = useState(4);
  const activeStop = JOURNEY_STOPS[activeIndex];

  const continentPaths = useMemo(() => CONTINENTS.map(toPolyPath), []);
  const arcs = useMemo(() => {
    const list = [];
    for (let i = 0; i < JOURNEY_STOPS.length - 1; i++) {
      const from = JOURNEY_STOPS[i];
      const to = JOURNEY_STOPS[i + 1];
      const bend = i === 1 ? 0.18 : i === 2 ? -0.18 : -0.12;
      list.push({
        id: `${from.id}-${to.id}`,
        d: arcPath(from, to, bend),
        index: i,
      });
    }
    return list;
  }, []);

  const handlePinClick = (pin) => {
    if (pin.stepIndices.length === 1) {
      setActiveIndex(pin.stepIndices[0]);
      return;
    }
    // Toggle between the two La Réunion stops
    setActiveIndex((prev) =>
      prev === pin.stepIndices[0] ? pin.stepIndices[1] : pin.stepIndices[0]
    );
  };

  const goPrev = () => setActiveIndex((prev) => (prev === 0 ? JOURNEY_STOPS.length - 1 : prev - 1));
  const goNext = () => setActiveIndex((prev) => (prev === JOURNEY_STOPS.length - 1 ? 0 : prev + 1));

  return (
    <section className="space-y-6" aria-label="Carte interactive du parcours">
      <div className="surface-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
            Itinéraire
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-inkPrimary">
            Mon parcours sur la carte
          </h2>
          <p className="text-sm text-inkSecondary max-w-2xl">
            Cliquez sur une étape ou directement sur un point de la carte pour parcourir les différents endroits où j&apos;ai étudié.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Étape précédente"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-mono text-xs text-inkMuted min-w-[56px] text-center whitespace-nowrap">
            {activeStop.step} / 0{JOURNEY_STOPS.length}
          </span>
          <button
            type="button"
            onClick={goNext}
            aria-label="Étape suivante"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Step pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Étapes du parcours">
        {JOURNEY_STOPS.map((stop, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={stop.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIndex(idx)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                  : 'surface-card text-inkSecondary hover:text-inkPrimary hover:border-borderStrong'
              }`}
            >
              <span className={`font-mono text-[11px] ${active ? 'opacity-75' : 'text-accentPink'}`}>
                {stop.step}
              </span>
              <span>{stop.place.split(',')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Map + Detail card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 surface-card p-3 sm:p-5 flex flex-col justify-center overflow-hidden">
          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Carte du monde montrant les étapes d'études de Matis : La Réunion, Kampot au Cambodge, Saint-Georges au Québec et Montpellier"
          >
            <defs>
              <linearGradient id="journeyArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--accent-green)" />
                <stop offset="100%" stopColor="var(--accent-pink)" />
              </linearGradient>
            </defs>

            {/* Subtle lat/lon grid */}
            <g stroke="var(--border-subtle)" strokeWidth="0.7" strokeDasharray="3 5">
              {[76, 152, 228, 304].map((y) => (
                <line key={`h-${y}`} x1="0" y1={y} x2={MAP_W} y2={y} />
              ))}
              {[136, 273, 410, 546, 683].map((x) => (
                <line key={`v-${x}`} x1={x} y1="0" x2={x} y2={MAP_H} />
              ))}
            </g>

            {/* Continent shapes */}
            <g>
              {continentPaths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="rgb(var(--bg-elevated-rgb) / 0.92)"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              ))}
            </g>

            {/* Flight paths */}
            <g fill="none" strokeLinecap="round">
              {arcs.map((arc) => {
                const isCompleted = arc.index < activeIndex;
                const isLatest = arc.index === activeIndex - 1;
                return (
                  <path
                    key={arc.id}
                    d={arc.d}
                    stroke={isCompleted ? 'url(#journeyArcGrad)' : 'var(--border-strong)'}
                    strokeWidth={isLatest ? 2.6 : isCompleted ? 1.8 : 1.1}
                    strokeDasharray={isCompleted ? undefined : '4 5'}
                    opacity={isLatest ? 1 : isCompleted ? 0.65 : 0.45}
                  />
                );
              })}
            </g>

            {/* Pins */}
            {UNIQUE_PINS.map((pin) => {
              const [cx, cy] = project(pin.lon, pin.lat);
              const isActive = pin.stepIndices.includes(activeIndex);
              const isVisited = pin.stepIndices.some((s) => s < activeIndex);

              return (
                <g
                  key={pin.key}
                  transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}
                  onClick={() => handlePinClick(pin)}
                  className="cursor-pointer focus:outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`Voir l'étape ${pin.label}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePinClick(pin);
                    }
                  }}
                >
                  <circle r="16" fill="transparent" />
                  {isActive && (
                    <circle
                      r="13"
                      fill="none"
                      stroke="var(--accent-pink)"
                      strokeWidth="1.5"
                      opacity="0.7"
                    >
                      <animate
                        attributeName="r"
                        from="6"
                        to="18"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        from="0.85"
                        to="0"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                  <circle
                    r={isActive ? 6.5 : 4.8}
                    fill={
                      isActive
                        ? 'var(--accent-pink)'
                        : isVisited
                          ? 'var(--accent-green)'
                          : 'var(--text-muted)'
                    }
                    stroke="var(--bg-base)"
                    strokeWidth="2"
                  />
                  <text
                    x={pin.dx}
                    y={pin.dy}
                    textAnchor={pin.anchor}
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={isActive ? '700' : '500'}
                    fill={isActive ? 'var(--text-primary)' : 'var(--text-secondary)'}
                  >
                    {pin.label}
                    {pin.stepIndices.length > 1 ? ' (×2)' : ''}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-4 surface-card overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStop.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col h-full"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-bgElevated border-b border-borderSubtle relative">
                <img
                  src={activeStop.photo}
                  alt={activeStop.photoAlt}
                  width={800}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-bgBase/85 border border-borderStrong font-mono text-[10.5px] text-accentPink backdrop-blur-sm">
                  {activeStop.step} · {activeStop.tag}
                </span>
              </div>

              <div className="p-5 sm:p-6 flex flex-col flex-grow gap-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-inkMuted">
                  <span>{activeStop.period}</span>
                  <span>{activeStop.coordsLabel}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-inkPrimary leading-snug flex items-center gap-1.5">
                  <MapPin size={16} className="text-accentGreen shrink-0" />
                  <span>{activeStop.place}</span>
                </h3>
                <p className="text-xs font-mono text-accentPink">{activeStop.title}</p>
                <p className="text-sm text-inkSecondary leading-relaxed mt-1">
                  {activeStop.text}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
