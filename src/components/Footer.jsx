import { useCallback, useEffect, useState } from 'react';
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
  Shield,
  X,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { profileData } from '../data/profile';

const STACK_ITEMS = [
  'React 19 & Vite',
  'Tailwind CSS',
  'Three.js (R3F)',
  'Express 5 (Node 20)',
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

function StatusModal({ status, loading, onRefresh, onClose }) {
  const lenis = useLenis();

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
                <div className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-1">
                  <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                    <Cpu size={13} className="text-accentPink" />
                    Température CPU
                  </p>
                  <p className="font-display text-xl font-bold text-inkPrimary">
                    {Number(status.cpuTempC).toFixed(1)}°C
                  </p>
                </div>
              )}

              <div className="p-3.5 rounded-xl border border-borderSubtle bg-bgElevated/50 space-y-1">
                <p className="font-mono text-[11px] text-inkMuted flex items-center gap-1.5">
                  <Clock size={13} className="text-accentGreen" />
                  Uptime
                </p>
                <p className="font-display text-xl font-bold text-inkPrimary">
                  {uptimeLabel || 'N/A'}
                </p>
              </div>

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
          <Link
            to="/admin"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-inkSecondary hover:text-inkPrimary transition-colors"
          >
            <Shield size={13} />
            Espace Admin
          </Link>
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
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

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

  const getPillLabel = () => {
    if (!status?.ok) {
      return 'Sous le capot';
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
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-borderSubtle bg-bgElevated/60 hover:border-borderStrong text-[11px] font-mono text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  status?.ok ? 'bg-accentGreen' : 'bg-inkMuted/70'
                }`}
                aria-hidden="true"
              />
              <span>{getPillLabel()}</span>
            </button>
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
            <Link
              to="/admin"
              className="text-xs font-mono text-inkMuted hover:text-inkPrimary transition-colors"
            >
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={profileData.identity.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Profil GitHub"
              className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/60 text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
            >
              <GithubIcon size={16} />
            </a>
            <a
              href={profileData.identity.linkedinUrl}
              target="_blank"
              rel="noreferrer"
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
        />
      )}
    </>
  );
}
