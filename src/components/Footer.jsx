import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import {
  Activity,
  Camera,
  Clock,
  Cpu,
  GitCommitHorizontal,
  HardDrive,
  Mail,
  RefreshCw,
  Server,
  Sparkles,
  X,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { profileData } from '../data/profile';
import { useEasterEggs } from '../context/EasterEggContext';
import { trackEvent } from '../utils/analytics';

const STACK_ITEMS = [
  'React 19 & Vite',
  'Tailwind CSS',
  'Three.js (R3F)',
  'Express 5 (Node.js)',
  'SQLite (sql.js) & Sharp',
  'Docker & GitHub Actions',
  'Cloudflare Tunnel',
  'Backups rclone / Drive',
];

function formatUptime(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds) || seconds < 0) {
    return null;
  }
  const totalMinutes = Math.floor(seconds / 60);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days}j ${hours}h` : `${days}j`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }
  return `${Math.max(minutes, 1)} min`;
}

function formatNodeShort(nodeVersion) {
  if (!nodeVersion) return 'Node';
  const match = String(nodeVersion).match(/v?(\d+)/);
  return match ? `Node ${match[1]}` : String(nodeVersion);
}

function TelemetryChart({ history }) {
  if (!Array.isArray(history) || history.length === 0) return null;

  const hasTemp = history.some((pt) => typeof pt.cpuTempC === 'number' && Number.isFinite(pt.cpuTempC));
  const series = history
    .map((pt) => ({
      t: Number(pt.t),
      val: hasTemp ? pt.cpuTempC : pt.memoryUsedMb,
    }))
    .filter((pt) => Number.isFinite(pt.t) && typeof pt.val === 'number' && Number.isFinite(pt.val));

  if (series.length === 0) return null;

  const unit = hasTemp ? '°C' : ' Mo';
  const label = hasTemp ? 'Température CPU (24h)' : 'Mémoire utilisée (24h)';
  const vals = series.map((p) => p.val);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const spread = Math.max(hasTemp ? 4 : 60, rawMax - rawMin);
  const minVal = Math.max(0, rawMin - spread * 0.25);
  const maxVal = rawMax + spread * 0.25;
  const range = Math.max(1, maxVal - minVal);

  const W = 380;
  const H = 88;
  const padX = 8;
  const padY = 12;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;

  const coords = series.map((pt, idx) => {
    const x = series.length === 1 ? W / 2 : padX + (idx / (series.length - 1)) * innerW;
    const y = padY + (1 - (pt.val - minVal) / range) * innerH;
    return { x, y, val: pt.val };
  });

  const linePath =
    coords.length === 1
      ? `M ${padX} ${coords[0].y.toFixed(1)} L ${W - padX} ${coords[0].y.toFixed(1)}`
      : coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const areaPath =
    coords.length === 1
      ? `M ${padX} ${coords[0].y.toFixed(1)} L ${W - padX} ${coords[0].y.toFixed(1)} L ${W - padX} ${H - 2} L ${padX} ${H - 2} Z`
      : `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${H - 2} L ${coords[0].x.toFixed(1)} ${H - 2} Z`;

  const last = coords[coords.length - 1];
  const fmt = (n) => (hasTemp ? Number(n).toFixed(1) : Math.round(n));

  return (
    <div className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted flex items-center gap-1.5">
          <Activity size={13} className="text-accentPink" />
          {label}
        </p>
        <div className="font-mono text-[10.5px] text-inkSecondary flex items-center gap-2.5">
          <span>min {fmt(rawMin)}{unit}</span>
          <span>max {fmt(rawMax)}{unit}</span>
          <span className="text-inkPrimary font-semibold">act. {fmt(last.val)}{unit}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-[88px] block overflow-visible"
        role="img"
        aria-label={`Graphique ${label}`}
      >
        <defs>
          <linearGradient id="telemetryAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-green)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent-green)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line x1={padX} y1={padY} x2={W - padX} y2={padY} stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <line x1={padX} y1={H - padY} x2={W - padX} y2={H - padY} stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <path d={areaPath} fill="url(#telemetryAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="var(--accent-green)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={last.x} cy={last.y} r="4" fill="var(--accent-pink)" stroke="var(--bg-surface-solid)" strokeWidth="1.5" />
      </svg>

      {series.length === 1 && (
        <p className="font-mono text-[10px] text-inkMuted">
          Premier relevé enregistré. Une mesure est ajoutée toutes les 10 minutes.
        </p>
      )}
    </div>
  );
}

function StatusModal({ status, loading, onRefresh, onClose, onOverheat }) {
  const lenis = useLenis();
  const tileClicksRef = useRef([]);

  const handleTileClick = () => {
    const now = Date.now();
    const recent = tileClicksRef.current.filter((ts) => now - ts < 3500);
    recent.push(now);
    tileClicksRef.current = recent;
    if (recent.length >= 6) {
      tileClicksRef.current = [];
      onOverheat?.();
    }
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lenis, onClose]);

  const memoryPercent =
    status?.memoryUsedMb != null && status?.memoryTotalMb
      ? Math.min(100, Math.round((status.memoryUsedMb / status.memoryTotalMb) * 100))
      : null;

  const uptimeLabel = formatUptime(status?.uptimeSec);
  const piPhoto = status?.piPhoto?.src
    ? status.piPhoto
    : {
        src: '/easter-egg/raspberry-pi.webp',
        title: 'Raspberry Pi en production',
        camera: 'Boîtier Labists ventilé',
      };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sous le capot du serveur"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-borderStrong shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface-solid)' }}
      >
        <div className="px-5 py-4 border-b border-borderSubtle flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                status?.ok ? 'bg-accentGreen' : 'bg-inkMuted'
              }`}
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-inkPrimary leading-tight">
                Sous le capot
              </h2>
              <p className="font-mono text-[11px] text-inkMuted">
                {status?.ok
                  ? status.isPi
                    ? 'Raspberry Pi en production'
                    : `Serveur Express actif (${status.platform || 'local'})`
                  : 'Aperçu statique (API /api/status indisponible)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Actualiser les métriques"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fenêtre"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {status?.ok ? (
            <div className="grid grid-cols-2 gap-3">
              {status.cpuTempC != null && (
                <button
                  type="button"
                  onClick={handleTileClick}
                  className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-1 text-left cursor-pointer hover:border-borderStrong transition-colors"
                >
                  <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                    <Cpu size={13} className="text-accentPink" />
                    Température CPU
                  </p>
                  <p className="font-display text-xl font-bold text-inkPrimary">
                    {Number(status.cpuTempC).toFixed(1)}°C
                  </p>
                </button>
              )}

              <button
                type="button"
                onClick={handleTileClick}
                className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-1 text-left cursor-pointer hover:border-borderStrong transition-colors"
              >
                <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                  <Clock size={13} className="text-accentGreen" />
                  Uptime
                </p>
                <p className="font-display text-xl font-bold text-inkPrimary">
                  {uptimeLabel || 'N/A'}
                </p>
              </button>

              {status.memoryUsedMb != null && status.memoryTotalMb != null && (
                <div className="col-span-2 p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                      <HardDrive size={13} className="text-accentGreen" />
                      Mémoire vive
                    </p>
                    <span className="font-mono text-xs text-inkPrimary">
                      {status.memoryUsedMb} / {status.memoryTotalMb} Mo
                      {memoryPercent != null ? ` (${memoryPercent}%)` : ''}
                    </span>
                  </div>
                  {memoryPercent != null && (
                    <div className="w-full h-1.5 rounded-full bg-bgBase overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accentGreen transition-all duration-300"
                        style={{ width: `${memoryPercent}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-1">
                <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                  <Camera size={13} className="text-accentPink" />
                  Photos SQLite
                </p>
                <p className="font-display text-xl font-bold text-inkPrimary">
                  {status.photoCount ?? 0}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-1">
                <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                  <GitCommitHorizontal size={13} className="text-accentGreen" />
                  Build / Runtime
                </p>
                <p className="font-mono text-xs font-medium text-inkPrimary truncate">
                  {status.gitSha ? status.gitSha.slice(0, 7) : 'local'} · {formatNodeShort(status.nodeVersion)}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-borderSubtle bg-bgElevated/40 text-sm text-inkSecondary leading-relaxed">
              Le front-end tourne actuellement sans le serveur Express associé. En production sur mon Raspberry Pi, cette fenêtre affiche la température CPU, la RAM, l&apos;uptime et le nombre de photos stockées dans SQLite.
            </div>
          )}

          {status?.ok && <TelemetryChart history={status.history} />}

          <figure className="rounded-xl border border-borderSubtle bg-bgElevated/45 overflow-hidden">
            <div className="w-full max-h-72 bg-bgBase flex items-center justify-center p-2">
              <img
                src={piPhoto.src}
                alt={piPhoto.title || 'Le Raspberry Pi qui héberge le site'}
                loading="lazy"
                decoding="async"
                className="max-h-64 w-auto object-contain rounded-lg"
              />
            </div>
            <figcaption className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] font-mono text-inkMuted">
              <span className="text-inkPrimary font-medium">Le serveur en vrai</span>
              <span className="truncate">{piPhoto.camera || piPhoto.title}</span>
            </figcaption>
          </figure>

          <div className="space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted flex items-center gap-1.5">
              <Activity size={13} className="text-accentGreen" />
              Stack technique
            </p>
            <div className="flex flex-wrap gap-2">
              {STACK_ITEMS.map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-1 rounded-lg border border-borderSubtle bg-bgElevated/60 font-mono text-xs text-inkSecondary"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-borderSubtle bg-bgElevated/30 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-inkMuted">
            Déploiement continu sur push main
          </span>
          <span className="font-mono text-[11px] text-inkMuted">
            matis-chedru.fr
          </span>
        </div>
      </div>
    </div>
  );
}

async function loadServerStatus(signal) {
  try {
    const res = await fetch('/api/status', { signal });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    const data = await res.json();
    if (data && typeof data.ok === 'boolean') {
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export default function Footer() {
  const location = useLocation();
  const { unlockedCount, totalSecrets, openSecretsModal, unlockEgg } = useEasterEggs();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Playful Pi overheat gag
  const [fakeTemp, setFakeTemp] = useState(null);
  const [overheatMessage, setOverheatMessage] = useState('');
  const heatClicksRef = useRef([]);
  const coolTimerRef = useRef(null);

  const triggerOverheatCooldown = useCallback(() => {
    if (coolTimerRef.current) window.clearTimeout(coolTimerRef.current);
    coolTimerRef.current = window.setTimeout(() => {
      setFakeTemp(null);
      setOverheatMessage('');
      heatClicksRef.current = [];
      coolTimerRef.current = null;
    }, 4500);
  }, []);

  const triggerFullOverheat = useCallback(() => {
    setFakeTemp(112);
    setOverheatMessage(
      '112°C ! Doucement sur les clics, on va pouvoir faire mijoter un rougail directement sur le processeur.'
    );
    unlockEgg('overheat');
    triggerOverheatCooldown();
  }, [unlockEgg, triggerOverheatCooldown]);

  const handleHeatPillClick = () => {
    const now = Date.now();
    const recent = heatClicksRef.current.filter((ts) => now - ts < 3200);
    recent.push(now);
    heatClicksRef.current = recent;

    const count = recent.length;
    if (count < 4) {
      return;
    }

    const temps = {
      4: 68,
      5: 76,
      6: 85,
      7: 94,
      8: 103,
      9: 108,
    };

    if (count >= 10) {
      triggerFullOverheat();
      return;
    }

    const nextTemp = temps[count] || 76;
    setFakeTemp(nextTemp);
    if (count >= 8) {
      setOverheatMessage('Aïe, le ventilateur (inexistant) commence à suer...');
    }
    triggerOverheatCooldown();
  };

  useEffect(() => {
    return () => {
      if (coolTimerRef.current) window.clearTimeout(coolTimerRef.current);
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setLoading(true);
    const data = await loadServerStatus();
    setStatus(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loadServerStatus(controller.signal).then((data) => {
      if (active) {
        setStatus(data);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (location.pathname.startsWith('/jeux/')) {
    return null;
  }

  const isHot = fakeTemp !== null && fakeTemp >= 85;
  const isOverheated = fakeTemp !== null && fakeTemp >= 112;

  const getPillLabel = () => {
    if (fakeTemp !== null) {
      return `Pi en ligne · ${fakeTemp}°C${isOverheated ? ' (AU SECOURS)' : ''}`;
    }
    if (!status?.ok) {
      return 'Pi · aperçu statique';
    }
    const uptime = formatUptime(status.uptimeSec);
    if (status.isPi) {
      const parts = ['Pi en ligne'];
      if (status.cpuTempC != null) {
        parts.push(`${Math.round(status.cpuTempC)}°C`);
      }
      if (uptime) {
        parts.push(`uptime ${uptime}`);
      }
      return parts.join(' · ');
    }
    const parts = ['Serveur actif', formatNodeShort(status.nodeVersion)];
    if (uptime) {
      parts.push(`uptime ${uptime}`);
    }
    return parts.join(' · ');
  };

  return (
    <>
      <footer className="w-full border-t border-borderSubtle relative z-10 print:hidden mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="font-display font-bold text-inkPrimary flex items-center gap-2">
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-accentPink" />
                <span className="w-2 h-2 rounded-full bg-accentGreen" />
              </span>
              <span>{profileData.identity.fullName}</span>
            </div>
            <p className="text-xs text-inkMuted flex items-center gap-1.5">
              <Server size={13} className="text-accentGreen shrink-0" />
              <span>Auto-hébergé sur Raspberry Pi (Docker, Cloudflare Tunnel &amp; SQLite)</span>
            </p>
            <div className="relative flex flex-wrap items-center gap-2">
              {overheatMessage && (
                <div
                  role="status"
                  className="absolute bottom-full left-0 mb-2 w-72 max-w-[85vw] p-3 rounded-xl border border-orange-500/60 bg-[#230c06] text-orange-100 text-xs font-mono leading-relaxed shadow-2xl z-20"
                >
                  {overheatMessage}
                </div>
              )}

              <button
                type="button"
                onClick={handleHeatPillClick}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] font-mono transition-all cursor-pointer ${
                  isOverheated
                    ? 'pi-shake border-red-500 bg-red-600/25 text-red-200 shadow-[0_0_20px_rgba(239,68,68,0.5)]'
                    : isHot
                      ? 'border-orange-500/80 bg-orange-500/20 text-orange-200 shadow-[0_0_12px_rgba(249,115,22,0.35)]'
                      : 'border-borderSubtle bg-bgElevated/60 hover:border-borderStrong text-inkSecondary hover:text-inkPrimary'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isOverheated
                      ? 'bg-red-500 animate-ping'
                      : isHot
                        ? 'bg-orange-400 animate-pulse'
                        : status?.ok
                          ? 'bg-accentGreen'
                          : 'bg-inkMuted/70'
                  }`}
                  aria-hidden="true"
                />
                <span>{getPillLabel()}</span>
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-borderSubtle bg-bgElevated/60 hover:border-accentGreen/60 text-[11px] font-mono text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer"
              >
                <Activity size={12} className="text-accentGreen" />
                <span>Sous le capot</span>
              </button>

              {unlockedCount > 0 && (
                <button
                  type="button"
                  onClick={openSecretsModal}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-accentPink/50 bg-bgElevated/75 hover:border-accentPink text-[11px] font-mono text-accentPink transition-colors cursor-pointer"
                >
                  <Sparkles size={11} />
                  <span>
                    {unlockedCount}/{totalSecrets} secrets
                  </span>
                </button>
              )}
            </div>
          </div>

          <nav
            aria-label="Liens de pied de page"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-inkSecondary"
          >
            <Link to="/projets" className="hover:text-inkPrimary transition-colors">
              Projets
            </Link>
            <Link to="/portfolio-apprentissage" className="hover:text-inkPrimary transition-colors">
              Apprentissage
            </Link>
            <Link to="/photographie" className="hover:text-inkPrimary transition-colors">
              Photos
            </Link>
            <Link to="/jeux" className="hover:text-inkPrimary transition-colors">
              Jeux
            </Link>
            <Link to="/cv" className="hover:text-inkPrimary transition-colors">
              CV
            </Link>
            <Link to="/contact" className="hover:text-inkPrimary transition-colors">
              Contact
            </Link>
            <Link to="/mentions-legales" className="hover:text-inkPrimary transition-colors">
              Mentions légales
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={profileData.identity.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('outbound_github', location.pathname)}
              aria-label="Profil GitHub"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
            >
              <GithubIcon size={16} />
            </a>
            <a
              href={profileData.identity.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('outbound_linkedin', location.pathname)}
              aria-label="Profil LinkedIn"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
            >
              <LinkedinIcon size={16} />
            </a>
            <a
              href={`mailto:${profileData.identity.email}`}
              aria-label="Envoyer un email"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
            >
              <Mail size={16} />
            </a>
          </div>
        </div>
      </footer>

      {modalOpen && (
        <StatusModal
          status={status}
          loading={loading}
          onRefresh={handleRefresh}
          onClose={() => setModalOpen(false)}
          onOverheat={() => {
            setModalOpen(false);
            triggerFullOverheat();
          }}
        />
      )}
    </>
  );
}
