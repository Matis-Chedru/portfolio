import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import exifr from 'exifr';
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  ExternalLink,
  GitBranch,
  HardDrive,
  Image as ImageIcon,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  MapPin,
  RefreshCw,
  Reply,
  Server,
  Sparkles,
  Thermometer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import {
  clearAdminToken,
  getAdminToken,
  getAuthHeaders,
  setAdminToken,
} from '../utils/adminAuth';

const FORMAT_OPTIONS = ['Numérique', 'Argentique', 'Smartphone'];
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const SMARTPHONE_RE =
  /iphone|samsung|pixel|xiaomi|oneplus|huawei|oppo|realme|redmi|poco|galaxy|sm-/i;

function cleanFilenameTitle(filename) {
  const base = String(filename || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Nouvelle photo';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function formatCameraLabel(make, model) {
  const cleanMake = String(make || '').trim();
  let cleanModel = String(model || '').trim();
  if (cleanModel.startsWith('NIKON ')) {
    cleanModel = `Nikon ${cleanModel.slice(6)}`;
  }
  if (!cleanModel) return cleanMake;
  if (!cleanMake) return cleanModel;
  const firstWord = cleanMake.split(/\s+/)[0].toLowerCase();
  if (
    cleanModel.toLowerCase().includes(firstWord) ||
    cleanModel.toLowerCase().startsWith('iphone')
  ) {
    return cleanModel;
  }
  return `${cleanMake} ${cleanModel}`;
}

async function extractPhotoMetadata(file) {
  const fallbackTitle = cleanFilenameTitle(file.name);
  try {
    const exif = await exifr.parse(file);
    if (!exif || typeof exif !== 'object') {
      return { title: fallbackTitle, camera: '', format: 'Numérique', hasExif: false };
    }

    const parts = [];
    const device = formatCameraLabel(exif.Make, exif.Model);
    if (device) parts.push(device);

    if (Number.isFinite(exif.FocalLength) && exif.FocalLength > 0) {
      parts.push(`${Number(exif.FocalLength.toFixed(1))}mm`);
    }
    if (Number.isFinite(exif.FNumber) && exif.FNumber > 0) {
      parts.push(`f/${Number(exif.FNumber.toFixed(1))}`);
    }
    if (Number.isFinite(exif.ExposureTime) && exif.ExposureTime > 0) {
      if (exif.ExposureTime < 1) {
        parts.push(`1/${Math.round(1 / exif.ExposureTime)}s`);
      } else {
        parts.push(`${Number(exif.ExposureTime.toFixed(1))}s`);
      }
    }
    if (Number.isFinite(exif.ISO) && exif.ISO > 0) {
      parts.push(`ISO ${Math.round(exif.ISO)}`);
    }

    const deviceProbe = `${exif.Make || ''} ${exif.Model || ''}`;
    const detectedFormat = SMARTPHONE_RE.test(deviceProbe) ? 'Smartphone' : 'Numérique';

    return {
      title: fallbackTitle,
      camera: parts.join(' · '),
      format: detectedFormat,
      hasExif: parts.length > 0,
    };
  } catch {
    return { title: fallbackTitle, camera: '', format: 'Numérique', hasExif: false };
  }
}

function formatUptime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return 'N/A';
  const total = Math.floor(seconds);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const parts = [];
  if (days > 0) parts.push(`${days}j`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  return parts.join(' ');
}

function formatDateFr(raw) {
  if (!raw) return '';
  const parsed = new Date(raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  return parsed.toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isUnreadStatus(status) {
  return status === 'unread' || status === 'new' || !status;
}

export default function Admin() {
  useDocumentTitle('Administration');

  // Auth state
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Tabs
  const [activeTab, setActiveTab] = useState('photos'); // 'photos' | 'messages' | 'system'
  const [notice, setNotice] = useState('');

  // Photos tab state
  const [photos, setPhotos] = useState([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [reorderingId, setReorderingId] = useState(null);
  const [confirmDeletePhotoId, setConfirmDeletePhotoId] = useState(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);

  // Quick multi-photo upload queue
  const [uploadQueue, setUploadQueue] = useState([]);
  const [sharedLocation, setSharedLocation] = useState('');
  const [sharedFormat, setSharedFormat] = useState('auto');
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);
  const previewUrlsRef = useRef([]);

  // Messages tab state
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageFilter, setMessageFilter] = useState('all'); // 'all' | 'unread' | 'archived'
  const [updatingMsgId, setUpdatingMsgId] = useState(null);
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState(null);

  // System tab state
  const [statusData, setStatusData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupError, setBackupError] = useState('');

  const showNotice = useCallback((msg) => {
    setNotice(msg);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const t = window.setTimeout(() => setNotice(''), 4200);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  const clearQueuePreviews = useCallback(() => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];
  }, []);

  const handleSessionExpired = useCallback(() => {
    clearAdminToken();
    setIsAuthenticated(false);
    setUsingDefaultPassword(false);
    setLoginError('Session expirée. Reconnecte-toi pour continuer.');
  }, []);

  const loadPhotos = useCallback(async () => {
    setPhotosLoading(true);
    try {
      const res = await fetch('/api/photos', { headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.photos)) {
        setPhotos(data.photos);
      }
    } catch {
      // Ignore network errors here
    } finally {
      setPhotosLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async () => {
    setMessagesLoading(true);
    try {
      const res = await fetch('/api/messages', {
        headers: { ...getAuthHeaders(), Accept: 'application/json' },
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setMessagesLoading(false);
    }
  }, [handleSessionExpired]);

  const loadSystemStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError('');
    try {
      const res = await fetch('/api/status', {
        headers: { ...getAuthHeaders(), Accept: 'application/json' },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Impossible de lire le statut serveur.');
      }
      const data = await res.json();
      setStatusData(data);
    } catch {
      setStatusError('Serveur API injoignable pour le moment.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadAllDashboardData = useCallback(() => {
    loadPhotos();
    loadMessages();
    loadSystemStatus();
  }, [loadPhotos, loadMessages, loadSystemStatus]);

  // Verify existing token on mount
  useEffect(() => {
    let active = true;

    async function verifyAuth() {
      const token = getAdminToken();
      if (!token) {
        if (active) setAuthChecking(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: { ...getAuthHeaders(), Accept: 'application/json' },
        });
        if (!active) return;
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          setIsAuthenticated(true);
          setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
          loadAllDashboardData();
        } else {
          clearAdminToken();
        }
      } catch {
        // Keep unauthenticated view if API is unreachable
      } finally {
        if (active) setAuthChecking(false);
      }
    }

    verifyAuth();
    return () => {
      active = false;
    };
  }, [loadAllDashboardData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setLoginError('Entre le mot de passe administrateur.');
      return;
    }

    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json().catch(() => ({}))
        : {};

      if (res.status === 429) {
        setLoginError(
          data.error || 'Trop de tentatives. Réessaie dans quelques minutes.'
        );
        return;
      }

      if (!res.ok || !data.token) {
        setLoginError(data.error || 'Mot de passe refusé ou serveur API indisponible.');
        return;
      }

      setAdminToken(data.token);
      setIsAuthenticated(true);
      setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
      setPasswordInput('');
      loadAllDashboardData();
    } catch {
      setLoginError('Impossible de joindre le serveur API.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setIsAuthenticated(false);
    setUsingDefaultPassword(false);
    setPhotos([]);
    setMessages([]);
    setStatusData(null);
    clearQueuePreviews();
    setUploadQueue([]);
  };

  // Multi-photo selection with auto-EXIF
  const handleSelectFiles = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;

    const oversized = picked.filter((f) => f.size > MAX_UPLOAD_BYTES);
    const valid = picked.filter((f) => f.size <= MAX_UPLOAD_BYTES);

    if (valid.length === 0) {
      setUploadError('Chaque image doit faire moins de 20 Mo.');
      return;
    }

    setUploadError(
      oversized.length > 0
        ? `${oversized.length} image(s) ignorée(s) car supérieure(s) à 20 Mo.`
        : ''
    );

    const prepared = await Promise.all(
      valid.map(async (file, idx) => {
        const previewUrl = URL.createObjectURL(file);
        previewUrlsRef.current.push(previewUrl);
        const meta = await extractPhotoMetadata(file);
        return {
          key: `${file.name}-${file.size}-${idx}-${Date.now()}`,
          file,
          previewUrl,
          title: meta.title,
          camera: meta.camera,
          format: meta.format,
          hasExif: meta.hasExif,
          status: 'pending',
          error: '',
        };
      })
    );

    setUploadQueue((prev) => [...prev, ...prepared]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeQueueItem = (key) => {
    setUploadQueue((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current = previewUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((item) => item.key !== key);
    });
  };

  const updateQueueTitle = (key, title) => {
    setUploadQueue((prev) =>
      prev.map((item) => (item.key === key ? { ...item, title } : item))
    );
  };

  const handleUploadBatch = async () => {
    const pending = uploadQueue.filter((item) => item.status !== 'done');
    if (pending.length === 0) return;

    setUploadingBatch(true);
    setUploadError('');
    setUploadProgress({ current: 0, total: pending.length });

    let okCount = 0;
    let errCount = 0;

    for (let i = 0; i < pending.length; i += 1) {
      const item = pending[i];
      setUploadProgress({ current: i + 1, total: pending.length });
      setUploadQueue((prev) =>
        prev.map((entry) =>
          entry.key === item.key ? { ...entry, status: 'uploading', error: '' } : entry
        )
      );

      try {
        const body = new FormData();
        body.append('title', item.title.trim() || cleanFilenameTitle(item.file.name));
        body.append('camera', item.camera.trim());
        body.append('format', sharedFormat === 'auto' ? item.format : sharedFormat);
        body.append('location', sharedLocation.trim());
        body.append('description', '');
        body.append('image', item.file);

        const res = await fetch('/api/photos', {
          method: 'POST',
          headers: getAuthHeaders(),
          body,
        });

        if (res.status === 401) {
          setUploadingBatch(false);
          handleSessionExpired();
          return;
        }

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.photo) {
          errCount += 1;
          setUploadQueue((prev) =>
            prev.map((entry) =>
              entry.key === item.key
                ? { ...entry, status: 'error', error: data.error || 'Échec de l’envoi' }
                : entry
            )
          );
          continue;
        }

        okCount += 1;
        setPhotos((prev) => [data.photo, ...prev]);
        setUploadQueue((prev) =>
          prev.map((entry) =>
            entry.key === item.key ? { ...entry, status: 'done', error: '' } : entry
          )
        );
      } catch {
        errCount += 1;
        setUploadQueue((prev) =>
          prev.map((entry) =>
            entry.key === item.key ? { ...entry, status: 'error', error: 'Erreur réseau' } : entry
          )
        );
      }
    }

    setUploadingBatch(false);

    if (errCount === 0 && okCount > 0) {
      showNotice(
        `${okCount} photo${okCount > 1 ? 's' : ''} ajoutée${okCount > 1 ? 's' : ''} à la Chambre Noire.`
      );
      clearQueuePreviews();
      setUploadQueue([]);
      setUploadProgress({ current: 0, total: 0 });
      loadSystemStatus();
    } else {
      setUploadError(`${okCount} réussie(s), ${errCount} en erreur.`);
    }
  };

  // Reorder photos
  const handleMovePhoto = async (photoId, direction) => {
    if (reorderingId !== null) return;
    const idx = photos.findIndex((p) => p.id === photoId);
    if (idx === -1) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;

    const prevPhotos = photos;
    const nextPhotos = [...photos];
    const [moved] = nextPhotos.splice(idx, 1);
    nextPhotos.splice(targetIdx, 0, moved);

    setPhotos(nextPhotos);
    setReorderingId(photoId);

    try {
      const res = await fetch('/api/photos/reorder', {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: nextPhotos.map((p) => p.id) }),
      });

      if (res.status === 401) {
        setPhotos(prevPhotos);
        handleSessionExpired();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPhotos(prevPhotos);
        showNotice(data.error || 'Impossible de changer l’ordre.');
        return;
      }
      if (Array.isArray(data.photos)) {
        setPhotos(data.photos);
      }
    } catch {
      setPhotos(prevPhotos);
      showNotice('Erreur réseau lors du réordonnancement.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleDeletePhoto = async (photo) => {
    setDeletingPhotoId(photo.id);
    try {
      const res = await fetch(`/api/photos/${photo.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        showNotice('Suppression impossible.');
        return;
      }
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      setConfirmDeletePhotoId(null);
      showNotice(`Photo « ${photo.title} » supprimée.`);
      loadSystemStatus();
    } catch {
      showNotice('Erreur réseau lors de la suppression.');
    } finally {
      setDeletingPhotoId(null);
    }
  };

  // Messages actions
  const handleUpdateMessageStatus = async (msgId, nextStatus) => {
    setUpdatingMsgId(msgId);
    try {
      const res = await fetch(`/api/messages/${msgId}`, {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.message) {
        setMessages((prev) =>
          prev.map((item) => (item.id === msgId ? data.message : item))
        );
        loadSystemStatus();
      }
    } catch {
      showNotice('Erreur réseau lors de la mise à jour du message.');
    } finally {
      setUpdatingMsgId(null);
    }
  };

  const handleDeleteMessage = async (msgId) => {
    setUpdatingMsgId(msgId);
    try {
      const res = await fetch(`/api/messages/${msgId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.ok) {
        setMessages((prev) => prev.filter((item) => item.id !== msgId));
        setConfirmDeleteMsgId(null);
        showNotice('Message supprimé.');
        loadSystemStatus();
      }
    } catch {
      showNotice('Erreur réseau lors de la suppression.');
    } finally {
      setUpdatingMsgId(null);
    }
  };

  // SQLite Backup download
  const handleDownloadBackup = async () => {
    setBackupLoading(true);
    setBackupError('');
    try {
      const res = await fetch('/api/admin/backup', {
        headers: getAuthHeaders(),
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!res.ok) {
        setBackupError('Impossible de télécharger la sauvegarde SQLite.');
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition') || '';
      const match = disposition.match(/filename="?([^"]+)"?/i);
      const today = new Date().toISOString().slice(0, 10);
      const filename = match ? match[1] : `portfolio-backup-${today}.sqlite`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      showNotice(`Sauvegarde téléchargée (${filename}).`);
    } catch {
      setBackupError('Erreur réseau lors du téléchargement de la sauvegarde.');
    } finally {
      setBackupLoading(false);
    }
  };

  const unreadCount = useMemo(
    () => messages.filter((m) => isUnreadStatus(m.status)).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      if (messageFilter === 'unread') return isUnreadStatus(msg.status);
      if (messageFilter === 'archived') return msg.status === 'archived';
      return msg.status !== 'archived';
    });
  }, [messages, messageFilter]);

  const ramPercent = useMemo(() => {
    if (!statusData?.memoryTotalMb) return 0;
    return Math.min(
      100,
      Math.round((statusData.memoryUsedMb / statusData.memoryTotalMb) * 100)
    );
  }, [statusData]);

  // Initial auth check screen
  if (authChecking) {
    return (
      <div className="w-full max-w-6xl pt-32 pb-24 flex items-center justify-center">
        <div className="surface-card px-6 py-5 flex items-center gap-3 text-sm text-inkSecondary">
          <Loader2 size={18} className="animate-spin text-accentPink" />
          Vérification de la session...
        </div>
      </div>
    );
  }

  // Unauthenticated login screen
  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="surface-card w-full max-w-md p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-2 border-l-2 border-accentPink pl-4">
            <p className="font-mono text-xs uppercase tracking-widest text-accentPink flex items-center gap-1.5">
              <Lock size={13} />
              Accès privé
            </p>
            <h1 className="font-display text-3xl font-bold text-inkPrimary">
              Administration
            </h1>
            <p className="text-xs sm:text-sm text-inkSecondary">
              Gestion de la Chambre Noire, des messages de contact et du Raspberry Pi.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-dashboard-password"
                className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
              >
                Mot de passe
              </label>
              <input
                id="admin-dashboard-password"
                type="password"
                autoFocus
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Mot de passe administrateur"
                className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-3 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-accentPink text-onAccentPink font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
            >
              {loginLoading && <Loader2 size={15} className="animate-spin" />}
              {loginLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Authenticated Dashboard
  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-2 border-l-2 border-accentGreen pl-5">
          <p className="font-mono text-xs uppercase tracking-widest text-accentGreen">
            Tableau de bord · Portfolio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-inkPrimary">
            Administration
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/photographie"
            className="surface-card inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-accentPink/60 transition-colors"
          >
            <ExternalLink size={13} className="text-accentPink" />
            Voir la galerie
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="surface-card inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
          >
            <LogOut size={13} />
            Déconnexion
          </button>
        </div>
      </motion.div>

      {/* Default Password Warning Banner */}
      {usingDefaultPassword && (
        <div
          role="alert"
          className="surface-card p-4 border-amber-500/60 bg-amber-500/10 flex items-start gap-3"
        >
          <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-semibold text-inkPrimary">
              Mot de passe par défaut utilisé
            </p>
            <p className="text-inkSecondary">
              Pense à définir une variable <code className="font-mono text-accentPink">ADMIN_PASSWORD</code> solide dans ton fichier <code className="font-mono text-accentPink">.env</code> sur le Raspberry Pi puis à redémarrer le conteneur.
            </p>
          </div>
        </div>
      )}

      {/* Status Notice */}
      {notice && (
        <div
          role="status"
          className="surface-card px-4 py-2.5 border-accentGreen/50 flex items-center justify-between gap-3 text-xs sm:text-sm text-inkPrimary"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Fermer"
            className="text-inkMuted hover:text-inkPrimary cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Sections d’administration"
        className="flex flex-wrap gap-2 border-b border-borderSubtle pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'photos'}
          onClick={() => setActiveTab('photos')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'photos'
              ? 'bg-accentPink text-onAccentPink font-semibold'
              : 'bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary'
          }`}
        >
          <ImageIcon size={15} />
          Photos
          <span className="font-mono text-[11px] opacity-85">({photos.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'messages'}
          onClick={() => setActiveTab('messages')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'messages'
              ? 'bg-accentGreen text-onAccentGreen font-semibold'
              : 'bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary'
          }`}
        >
          <Inbox size={15} />
          Messages
          {unreadCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                activeTab === 'messages'
                  ? 'bg-black/20 text-onAccentGreen'
                  : 'bg-accentPink text-onAccentPink'
              }`}
            >
              {unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'system'}
          onClick={() => setActiveTab('system')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'system'
              ? 'bg-inkPrimary text-bgBase font-semibold'
              : 'bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary'
          }`}
        >
          <Server size={15} />
          Système
        </button>
      </div>

      {/* TAB 1: PHOTOS */}
      {activeTab === 'photos' && (
        <div className="space-y-6">
          {/* Quick Mobile-First Multi-Photo Upload Box */}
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
                onChange={handleSelectFiles}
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
                    onClick={() => {
                      clearQueuePreviews();
                      setUploadQueue([]);
                      setUploadError('');
                    }}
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
                          onChange={(e) => updateQueueTitle(item.key, e.target.value)}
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
                            onClick={() => removeQueueItem(item.key)}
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
                      onChange={(e) => setSharedLocation(e.target.value)}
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
                      onChange={(e) => setSharedFormat(e.target.value)}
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
                  onClick={handleUploadBatch}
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

          {/* Compact Photo List with Reorder & Quick Delete */}
          <div className="surface-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-inkPrimary">
                Galerie actuelle ({photos.length})
              </h2>
              <button
                type="button"
                onClick={loadPhotos}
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
                        onClick={() => handleMovePhoto(photo.id, -1)}
                        disabled={idx === 0 || reorderingId !== null}
                        aria-label={`Monter ${photo.title}`}
                        title="Monter"
                        className="p-2 rounded-lg bg-bgElevated border border-borderSubtle text-inkSecondary hover:text-inkPrimary hover:border-accentGreen disabled:opacity-35 transition-colors cursor-pointer"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePhoto(photo.id, 1)}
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
                            onClick={() => handleDeletePhoto(photo)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePhotoId(null)}
                            className="px-2 py-1.5 rounded-lg bg-bgElevated text-xs text-inkSecondary hover:text-inkPrimary cursor-pointer"
                          >
                            Non
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePhotoId(photo.id)}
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
      )}

      {/* TAB 2: MESSAGES */}
      {activeTab === 'messages' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les messages">
              {[
                { id: 'all', label: 'Tous' },
                { id: 'unread', label: `Non lus (${unreadCount})` },
                { id: 'archived', label: 'Archivés' },
              ].map((opt) => {
                const pressed = messageFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setMessageFilter(opt.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-mono border transition-colors cursor-pointer ${
                      pressed
                        ? 'bg-accentGreen text-onAccentGreen border-accentGreen font-semibold'
                        : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={loadMessages}
              disabled={messagesLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderStrong text-xs font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
            >
              <RefreshCw size={12} className={messagesLoading ? 'animate-spin' : ''} />
              Actualiser
            </button>
          </div>

          {filteredMessages.length === 0 ? (
            <div className="surface-card p-10 text-center space-y-2">
              <Inbox size={26} className="mx-auto text-inkMuted" />
              <p className="font-display text-lg font-bold text-inkPrimary">
                Aucun message dans cette vue
              </p>
              <p className="text-xs sm:text-sm text-inkSecondary">
                Les messages envoyés depuis la page Contact apparaissent ici.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMessages.map((msg) => {
                const unread = isUnreadStatus(msg.status);
                const archived = msg.status === 'archived';
                const busy = updatingMsgId === msg.id;
                const mailtoHref = `mailto:${encodeURIComponent(msg.email || '')}?subject=${encodeURIComponent(
                  `Re: ${msg.subject || 'Contact portfolio'}`
                )}`;

                return (
                  <article
                    key={msg.id}
                    className={`surface-card p-5 space-y-3.5 ${
                      unread ? 'border-accentGreen/60' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold ${
                              unread
                                ? 'bg-accentGreen text-onAccentGreen'
                                : archived
                                  ? 'bg-bgElevated text-inkMuted'
                                  : 'bg-bgElevated text-inkSecondary'
                            }`}
                          >
                            {unread ? 'Non lu' : archived ? 'Archivé' : 'Lu'}
                          </span>
                          <h3 className="font-display font-bold text-base sm:text-lg text-inkPrimary">
                            {msg.subject || '(Sans objet)'}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-inkSecondary">
                          <span className="font-medium text-inkPrimary">{msg.name}</span>
                          <a
                            href={`mailto:${msg.email}`}
                            className="font-mono text-accentPink hover:underline"
                          >
                            {msg.email}
                          </a>
                          {msg.company && (
                            <span className="inline-flex items-center gap-1 text-inkMuted">
                              <Building2 size={12} />
                              {msg.company}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="font-mono text-[11px] text-inkMuted shrink-0">
                        {formatDateFr(msg.created_at)}
                      </span>
                    </div>

                    <p className="text-sm text-inkSecondary whitespace-pre-wrap leading-relaxed bg-bgElevated/60 rounded-xl p-3.5 border border-borderSubtle">
                      {msg.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accentPink text-onAccentPink text-xs font-semibold hover:opacity-90 transition-opacity"
                        >
                          <Reply size={13} />
                          Répondre
                        </a>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleUpdateMessageStatus(msg.id, unread ? 'read' : 'unread')
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgElevated border border-borderSubtle text-xs text-inkPrimary hover:border-accentGreen disabled:opacity-50 cursor-pointer"
                        >
                          {unread ? <MailOpen size={13} /> : <Mail size={13} />}
                          {unread ? 'Marquer lu' : 'Marquer non lu'}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleUpdateMessageStatus(msg.id, archived ? 'read' : 'archived')
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgElevated border border-borderSubtle text-xs text-inkSecondary hover:text-inkPrimary disabled:opacity-50 cursor-pointer"
                        >
                          <Archive size={13} />
                          {archived ? 'Désarchiver' : 'Archiver'}
                        </button>
                      </div>

                      {confirmDeleteMsgId === msg.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMsgId(null)}
                            className="px-2 py-1.5 rounded-lg bg-bgElevated text-xs text-inkSecondary hover:text-inkPrimary cursor-pointer"
                          >
                            Annuler
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMsgId(msg.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-inkMuted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 size={13} />
                          Supprimer
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SYSTÈME */}
      {activeTab === 'system' && (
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
              onClick={loadSystemStatus}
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
                  {statusData.photoCount ?? photos.length} photos
                </p>
                <p className="text-xs text-inkSecondary">
                  {statusData.unreadMessages ?? unreadCount} message
                  {(statusData.unreadMessages ?? unreadCount) > 1 ? 's' : ''} non lu
                  {(statusData.unreadMessages ?? unreadCount) > 1 ? 's' : ''}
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

          {/* SQLite Backup Box */}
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
              onClick={handleDownloadBackup}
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
      )}
    </div>
  );
}
