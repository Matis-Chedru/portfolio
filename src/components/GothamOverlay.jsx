import { useTheme } from '../context/ThemeContext';

export default function GothamOverlay() {
  const { theme } = useTheme();
  if (theme !== 'gotham') return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden print:hidden"
    >
      {/* Subtle noir vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(3, 4, 8, 0.72) 100%)',
        }}
      />

      {/* Bat-Signal spotlight cone & cloud seal */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMaxYMin slice"
        className="w-full h-full opacity-90"
      >
        <defs>
          <linearGradient id="gothamBeam" x1="12%" y1="100%" x2="78%" y2="12%">
            <stop offset="0%" stopColor="#f5c518" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#f5c518" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#f5c518" stopOpacity="0.02" />
          </linearGradient>
          <radialGradient id="gothamCloudGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5c518" stopOpacity="0.46" />
            <stop offset="52%" stopColor="#f5c518" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#06070b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Diagonal spotlight beam from bottom-left roof toward upper-right sky */}
        <polygon points="180,960 250,960 1335,235 1085,78" fill="url(#gothamBeam)" />

        {/* Glowing projected Bat-Signal */}
        <g className="gotham-signal-drift" transform="translate(1205, 165) rotate(-14)">
          <ellipse cx="0" cy="0" rx="135" ry="96" fill="url(#gothamCloudGlow)" />
          <ellipse
            cx="0"
            cy="0"
            rx="78"
            ry="52"
            fill="#f5c518"
            fillOpacity="0.18"
            stroke="#f5c518"
            strokeOpacity="0.34"
            strokeWidth="1.4"
          />
          <g transform="translate(-50, -50)">
            <path
              d="M 50 39.44 L 52.58 39.44 L 54.73 29.84 L 56.45 42.8 C 61.61 41.84, 66.34 37.52, 70.64 33.2 C 77.52 34.64, 85.26 39.44, 93 45.2 C 85.69 48.56, 80.55 53.84, 78.38 61 C 72.36 55.76, 65.91 55.28, 61.61 62.96 C 57.74 58.64, 53.44 61.52, 50 70.16 C 46.56 61.52, 42.26 58.64, 38.39 62.96 C 34.09 55.28, 27.64 55.76, 21.62 61 C 19.47 53.84, 14.31 48.56, 7 45.2 C 14.74 39.44, 22.48 34.64, 29.36 33.2 C 33.66 37.52, 38.39 41.84, 43.55 42.8 L 45.27 29.84 L 47.42 39.44 Z"
              fill="#0a0c12"
              stroke="#f5c518"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>

      {/* Discreet corner HUD tag */}
      <div className="hidden sm:flex fixed bottom-4 right-4 items-center gap-2 px-2.5 py-1 rounded-md border border-[#f5c518]/30 bg-[#06070b]/80 font-mono text-[10px] tracking-widest text-[#f5c518]/85">
        <span className="w-1.5 h-1.5 rounded-full bg-[#f5c518] animate-pulse" />
        <span>GOTHAM // NODE PI-MATIS</span>
      </div>
    </div>
  );
}
