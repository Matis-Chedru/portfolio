import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Server,
  Trophy,
  X,
} from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { clearAdminToken, getAdminToken, setAdminToken } from '../utils/adminAuth';
import { cleanFilenameTitle, preparePhotoFiles } from '../utils/photoExif';
import * as api from '../services/portfolioApi';
import { isUnreadStatus } from '../features/admin/adminFormatters';
import AdminLoginView, { AdminAuthChecking } from '../features/admin/components/AdminLoginView';
import AdminPhotosTab from '../features/admin/components/AdminPhotosTab';
import AdminMessagesTab from '../features/admin/components/AdminMessagesTab';
import AdminAnalyticsTab from '../features/admin/components/AdminAnalyticsTab';
import AdminLeaderboardTab from '../features/admin/components/AdminLeaderboardTab';
import AdminSystemTab from '../features/admin/components/AdminSystemTab';

export default function Admin() {
  useDocumentTitle('Administration');

  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('photos');
  const [notice, setNotice] = useState('');

  const [photos, setPhotos] = useState([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [reorderingId, setReorderingId] = useState(null);
  const [confirmDeletePhotoId, setConfirmDeletePhotoId] = useState(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);

  const [uploadQueue, setUploadQueue] = useState([]);
  const [sharedLocation, setSharedLocation] = useState('');
  const [sharedFormat, setSharedFormat] = useState('auto');
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);
  const previewUrlsRef = useRef([]);

  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageFilter, setMessageFilter] = useState('all');
  const [updatingMsgId, setUpdatingMsgId] = useState(null);
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState(null);

  const [statusData, setStatusData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupError, setBackupError] = useState('');

  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsDays, setAnalyticsDays] = useState(30);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');

  const [leaderboardPlayers, setLeaderboardPlayers] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [confirmDeletePlayerId, setConfirmDeletePlayerId] = useState(null);
  const [deletingPlayerId, setDeletingPlayerId] = useState(null);

  const showNotice = useCallback((msg) => setNotice(msg), []);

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
      const res = await api.fetchPhotos();
      if (res.ok && Array.isArray(res.data.photos)) {
        setPhotos(res.data.photos);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setPhotosLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async () => {
    setMessagesLoading(true);
    try {
      const res = await api.fetchMessages();
      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (res.ok && Array.isArray(res.data.messages)) {
        setMessages(res.data.messages);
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
      const res = await api.fetchSystemStatus();
      if (!res.ok) throw new Error(res.error);
      setStatusData(res.data);
    } catch {
      setStatusError('Serveur API injoignable pour le moment.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadAnalytics = useCallback(
    async (days = analyticsDays) => {
      setAnalyticsLoading(true);
      setAnalyticsError('');
      try {
        const res = await api.fetchAnalyticsSummary(days);
        if (res.unauthorized) {
          handleSessionExpired();
          return;
        }
        if (!res.ok) throw new Error(res.error);
        setAnalyticsData(res.data);
      } catch {
        setAnalyticsError('Impossible de charger les statistiques.');
      } finally {
        setAnalyticsLoading(false);
      }
    },
    [analyticsDays, handleSessionExpired]
  );

  const loadLeaderboardPlayers = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const res = await api.fetchAdminLeaderboard();
      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (res.ok && Array.isArray(res.data.players)) {
        setLeaderboardPlayers(res.data.players);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setLeaderboardLoading(false);
    }
  }, [handleSessionExpired]);

  const loadAllDashboardData = useCallback(() => {
    loadPhotos();
    loadMessages();
    loadSystemStatus();
    loadAnalytics(30);
    loadLeaderboardPlayers();
  }, [loadPhotos, loadMessages, loadSystemStatus, loadAnalytics, loadLeaderboardPlayers]);

  useEffect(() => {
    let active = true;

    async function verifyAuth() {
      if (!getAdminToken()) {
        if (active) setAuthChecking(false);
        return;
      }
      try {
        const res = await api.checkAdminSession();
        if (!active) return;
        if (res.ok) {
          setIsAuthenticated(true);
          setUsingDefaultPassword(Boolean(res.data.usingDefaultPassword));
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
      const res = await api.loginAdmin(passwordInput);
      if (res.status === 429) {
        setLoginError(res.error || 'Trop de tentatives. Réessaie dans quelques minutes.');
        return;
      }
      if (!res.ok || !res.data.token) {
        setLoginError(res.error || 'Mot de passe refusé ou serveur API indisponible.');
        return;
      }
      setAdminToken(res.data.token);
      setIsAuthenticated(true);
      setUsingDefaultPassword(Boolean(res.data.usingDefaultPassword));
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
    setAnalyticsData(null);
    setLeaderboardPlayers([]);
    clearQueuePreviews();
    setUploadQueue([]);
  };

  const handleChangeAnalyticsDays = (nextDays) => {
    setAnalyticsDays(nextDays);
    loadAnalytics(nextDays);
  };

  const handleDeletePlayer = async (player) => {
    setDeletingPlayerId(player.id);
    try {
      const res = await api.deleteAdminLeaderboardPlayer(player.id);
      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (res.ok) {
        setLeaderboardPlayers((prev) => prev.filter((item) => item.id !== player.id));
        setConfirmDeletePlayerId(null);
        showNotice(`Joueur « ${player.pseudo} » supprimé.`);
      } else {
        showNotice(res.error || 'Suppression impossible.');
      }
    } catch {
      showNotice('Erreur réseau lors de la suppression.');
    } finally {
      setDeletingPlayerId(null);
    }
  };

  const handleSelectFiles = async (e) => {
    const { items, previewUrls, error } = await preparePhotoFiles(e.target.files);
    setUploadError(error);
    if (items.length === 0) return;

    previewUrlsRef.current.push(...previewUrls);
    setUploadQueue((prev) => [...prev, ...items]);
    if (fileInputRef.current) fileInputRef.current.value = '';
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

  const handleClearQueue = () => {
    clearQueuePreviews();
    setUploadQueue([]);
    setUploadError('');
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

        const res = await api.createPhoto(body);
        if (res.unauthorized) {
          setUploadingBatch(false);
          handleSessionExpired();
          return;
        }
        if (!res.ok || !res.data.photo) {
          errCount += 1;
          setUploadQueue((prev) =>
            prev.map((entry) =>
              entry.key === item.key
                ? { ...entry, status: 'error', error: res.error || 'Échec de l’envoi' }
                : entry
            )
          );
          continue;
        }

        okCount += 1;
        setPhotos((prev) => [res.data.photo, ...prev]);
        setUploadQueue((prev) =>
          prev.map((entry) =>
            entry.key === item.key ? { ...entry, status: 'done', error: '' } : entry
          )
        );
      } catch {
        errCount += 1;
        setUploadQueue((prev) =>
          prev.map((entry) =>
            entry.key === item.key
              ? { ...entry, status: 'error', error: 'Erreur réseau' }
              : entry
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
      const res = await api.reorderPhotos(nextPhotos.map((p) => p.id));
      if (res.unauthorized) {
        setPhotos(prevPhotos);
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        setPhotos(prevPhotos);
        showNotice(res.error || 'Impossible de changer l’ordre.');
        return;
      }
      if (Array.isArray(res.data.photos)) {
        setPhotos(res.data.photos);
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
      const res = await api.deletePhoto(photo.id);
      if (res.unauthorized) {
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

  const handleUpdateMessageStatus = async (msgId, nextStatus) => {
    setUpdatingMsgId(msgId);
    try {
      const res = await api.updateMessageStatus(msgId, nextStatus);
      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (res.ok && res.data.message) {
        setMessages((prev) =>
          prev.map((item) => (item.id === msgId ? res.data.message : item))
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
      const res = await api.deleteMessage(msgId);
      if (res.unauthorized) {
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

  const handleDownloadBackup = async () => {
    setBackupLoading(true);
    setBackupError('');
    try {
      const res = await api.downloadDatabaseBackup();
      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (!res.ok || !res.blob) {
        setBackupError(res.error || 'Impossible de télécharger la sauvegarde SQLite.');
        return;
      }
      const downloadUrl = URL.createObjectURL(res.blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = res.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
      showNotice(`Sauvegarde téléchargée (${res.filename}).`);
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
    return Math.min(100, Math.round((statusData.memoryUsedMb / statusData.memoryTotalMb) * 100));
  }, [statusData]);

  if (authChecking) return <AdminAuthChecking />;

  if (!isAuthenticated) {
    return (
      <AdminLoginView
        passwordInput={passwordInput}
        loginLoading={loginLoading}
        loginError={loginError}
        onPasswordChange={setPasswordInput}
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 space-y-6">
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
          aria-selected={activeTab === 'analytics'}
          onClick={() => setActiveTab('analytics')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-accentGreen text-onAccentGreen font-semibold'
              : 'bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary'
          }`}
        >
          <BarChart3 size={15} />
          Statistiques
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'leaderboard'}
          onClick={() => setActiveTab('leaderboard')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'bg-accentPink text-onAccentPink font-semibold'
              : 'bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary'
          }`}
        >
          <Trophy size={15} />
          Classements
          <span className="font-mono text-[11px] opacity-85">({leaderboardPlayers.length})</span>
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

      {activeTab === 'photos' && (
        <AdminPhotosTab
          photos={photos}
          photosLoading={photosLoading}
          reorderingId={reorderingId}
          confirmDeletePhotoId={confirmDeletePhotoId}
          deletingPhotoId={deletingPhotoId}
          uploadQueue={uploadQueue}
          sharedLocation={sharedLocation}
          sharedFormat={sharedFormat}
          uploadingBatch={uploadingBatch}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
          fileInputRef={fileInputRef}
          onSelectFiles={handleSelectFiles}
          onRemoveQueueItem={removeQueueItem}
          onUpdateQueueTitle={updateQueueTitle}
          onClearQueue={handleClearQueue}
          onSharedLocationChange={setSharedLocation}
          onSharedFormatChange={setSharedFormat}
          onUploadBatch={handleUploadBatch}
          onRefreshPhotos={loadPhotos}
          onMovePhoto={handleMovePhoto}
          onRequestDelete={setConfirmDeletePhotoId}
          onCancelDelete={() => setConfirmDeletePhotoId(null)}
          onConfirmDelete={handleDeletePhoto}
        />
      )}

      {activeTab === 'messages' && (
        <AdminMessagesTab
          messages={filteredMessages}
          unreadCount={unreadCount}
          messageFilter={messageFilter}
          messagesLoading={messagesLoading}
          updatingMsgId={updatingMsgId}
          confirmDeleteMsgId={confirmDeleteMsgId}
          onFilterChange={setMessageFilter}
          onRefresh={loadMessages}
          onUpdateStatus={handleUpdateMessageStatus}
          onRequestDelete={setConfirmDeleteMsgId}
          onCancelDelete={() => setConfirmDeleteMsgId(null)}
          onConfirmDelete={handleDeleteMessage}
        />
      )}

      {activeTab === 'analytics' && (
        <AdminAnalyticsTab
          data={analyticsData}
          days={analyticsDays}
          loading={analyticsLoading}
          error={analyticsError}
          onChangeDays={handleChangeAnalyticsDays}
          onRefresh={() => loadAnalytics(analyticsDays)}
        />
      )}

      {activeTab === 'leaderboard' && (
        <AdminLeaderboardTab
          players={leaderboardPlayers}
          loading={leaderboardLoading}
          confirmDeleteId={confirmDeletePlayerId}
          deletingId={deletingPlayerId}
          onRefresh={loadLeaderboardPlayers}
          onRequestDelete={setConfirmDeletePlayerId}
          onCancelDelete={() => setConfirmDeletePlayerId(null)}
          onConfirmDelete={handleDeletePlayer}
        />
      )}

      {activeTab === 'system' && (
        <AdminSystemTab
          statusData={statusData}
          statusLoading={statusLoading}
          statusError={statusError}
          ramPercent={ramPercent}
          photoCountFallback={photos.length}
          unreadCountFallback={unreadCount}
          backupLoading={backupLoading}
          backupError={backupError}
          onRefreshStatus={loadSystemStatus}
          onDownloadBackup={handleDownloadBackup}
        />
      )}
    </div>
  );
}
