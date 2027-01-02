import {
  Activity,
  Clock,
  Cpu,
  Database,
  Download,
  GitBranch,
  HardDrive,
  Loader2,
  RefreshCw,
  Thermometer,
} from 'lucide-react';
import { formatUptime } from '../adminFormatters';

export default function AdminSystemTab({
  statusData,
  statusLoading,
  statusError,
  ramPercent,
  photoCountFallback,
  unreadCountFallback,
  backupLoading,
  backupError,
  onRefreshStatus,
  onDownloadBackup,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-inkPrimary">
            État du serveur &amp; sauvegardes
          </h2>
          <p className="text-xs text-inkSecondary">
            Métriques temps réel renvoyées par le backend Node.js / SQLite.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshStatus}
          disabled={statusLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-borderStrong text-xs font-mono text-inkPrimary hover:border-accentGreen transition-colors cursor-pointer"
        >
          <RefreshCw size={13} className={statusLoading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {statusError && (
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          {statusError}
        </p>
      )}

      {statusData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="surface-card p-5 space-y-1.5">
            <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
              <Activity size={14} className="text-accentGreen" />
              Statut &amp; plateforme
            </p>
            <p className="font-display text-2xl font-bold text-inkPrimary">
              {statusData.ok ? 'En ligne' : 'Dégradé'}
            </p>
            <p className="text-xs font-mono text-inkSecondary">
              {statusData.isPi ? 'Raspberry Pi' : statusData.platform || 'Serveur'} · Node{' '}
              {statusData.nodeVersion || 'N/A'}
            </p>
          </div>

          <div className="surface-card p-5 space-y-1.5">
            <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
              <Thermometer size={14} className="text-accentPink" />
              Température CPU
            </p>
            <p className="font-display text-2xl font-bold text-inkPrimary">
              {statusData.cpuTempC !== null && statusData.cpuTempC !== undefined
                ? `${Number(statusData.cpuTempC).toFixed(1)} °C`
                : 'Non disponible'}
            </p>
            <p className="text-xs text-inkSecondary">
              {statusData.isPi ? 'Sonde thermique Raspberry Pi' : 'Sonde Linux non détectée'}
            </p>
          </div>

          <div className="surface-card p-5 space-y-2">
            <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
              <HardDrive size={14} className="text-accentGreen" />
              Mémoire RAM
            </p>
            <p className="font-display text-2xl font-bold text-inkPrimary">
              {statusData.memoryUsedMb ?? 0} / {statusData.memoryTotalMb ?? 0} Mo
            </p>
            <div className="h-2 rounded-full bg-bgElevated overflow-hidden border border-borderSubtle">
              <div
                className="h-full bg-accentGreen transition-all duration-300"
                style={{ width: `${ramPercent}%` }}
              />
            </div>
          </div>

          <div className="surface-card p-5 space-y-1.5">
            <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
              <Clock size={14} className="text-accentPink" />
              Uptime
            </p>
            <p className="font-display text-2xl font-bold text-inkPrimary">
              {formatUptime(statusData.uptimeSec)}
            </p>
            <p className="text-xs text-inkSecondary">Temps depuis le dernier démarrage</p>
          </div>

          <div className="surface-card p-5 space-y-1.5">
            <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
              <Database size={14} className="text-accentGreen" />
              Base SQLite
            </p>
            <p className="font-display text-2xl font-bold text-inkPrimary">
              {statusData.photoCount ?? photoCountFallback} photos
            </p>
            <p className="text-xs text-inkSecondary">
              {statusData.unreadMessages ?? unreadCountFallback} message
              {(statusData.unreadMessages ?? unreadCountFallback) > 1 ? 's' : ''} non lu
              {(statusData.unreadMessages ?? unreadCountFallback) > 1 ? 's' : ''}
            </p>
          </div>

          <div className="surface-card p-5 space-y-1.5">
            <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
              <GitBranch size={14} className="text-accentPink" />
              Déploiement
            </p>
            <p className="font-mono text-lg font-bold text-inkPrimary truncate">
              {statusData.gitSha ? String(statusData.gitSha).slice(0, 10) : 'local'}
            </p>
            <p className="text-xs text-inkSecondary flex items-center gap-1">
              <Cpu size={12} />
              Commit déployé
            </p>
          </div>
        </div>
      )}

      <div className="surface-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-accentGreen/40">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-inkPrimary flex items-center gap-2">
            <Database size={18} className="text-accentGreen" />
            Sauvegarde de la base SQLite
          </h3>
          <p className="text-xs sm:text-sm text-inkSecondary">
            Télécharge une copie complète du fichier <code className="font-mono text-accentPink">portfolio.sqlite</code> (photos, ordre et messages de contact).
          </p>
          {backupError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400 pt-1">
              {backupError}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onDownloadBackup}
          disabled={backupLoading}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity shrink-0 cursor-pointer"
        >
          {backupLoading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Export...
            </>
          ) : (
            <>
              <Download size={15} />
              Télécharger la sauvegarde SQLite
            </>
          )}
        </button>
      </div>
    </div>
  );
}
