import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ImagePlus, Lock, LogOut, Plus, Settings, X } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useEasterEggs } from '../context/EasterEggContext';
import { clearAdminToken, getAdminToken, setAdminToken } from '../utils/adminAuth';
import {
  FILTER_FORMATS,
  FORMAT_OPTIONS,
  cleanFilenameTitle,
  preparePhotoFiles,
} from '../utils/photoExif';
import * as api from '../services/portfolioApi';
import { DEFAULT_PHOTOS, EMPTY_FORM } from '../features/photos/defaultPhotos';
import SafelightOverlay from '../features/photos/components/SafelightOverlay';
import PhotoFilterBar from '../features/photos/components/PhotoFilterBar';
import ContactSheetView from '../features/photos/components/ContactSheetView';
import PhotoGridView from '../features/photos/components/PhotoGridView';
import PhotoLightbox from '../features/photos/components/PhotoLightbox';
import PhotoLoginModal from '../features/photos/components/PhotoLoginModal';
import PhotoEditorModal from '../features/photos/components/PhotoEditorModal';
import PhotoDeleteModal from '../features/photos/components/PhotoDeleteModal';

export default function Photos() {
  useDocumentTitle('Chambre Noire');
  const [searchParams, setSearchParams] = useSearchParams();
  const { unlockEgg } = useEasterEggs();

  const [photos, setPhotos] = useState(DEFAULT_PHOTOS);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [failedImages, setFailedImages] = useState(() => new Set());

  const [activeFormat, setActiveFormat] = useState('Tous');
  const [activeLocation, setActiveLocation] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [safelightLocal, setSafelightLocal] = useState(false);
  const keyBufferRef = useRef('');

  const safelightParam = searchParams.get('safelight') === '1';
  const safelightMode = safelightLocal || safelightParam;

  const activateSafelight = useCallback(() => {
    setSafelightLocal(true);
    unlockEgg('safelight');
  }, [unlockEgg]);

  const deactivateSafelight = useCallback(() => {
    setSafelightLocal(false);
    if (searchParams.get('safelight')) {
      const next = new URLSearchParams(searchParams);
      next.delete('safelight');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const handleKey = (e) => {
      const target = e.target;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (typeof e.key !== 'string' || e.key.length !== 1) return;

      keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-8);
      if (keyBufferRef.current.endsWith('35mm') || keyBufferRef.current.endsWith('kodak')) {
        keyBufferRef.current = '';
        activateSafelight();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activateSafelight]);

  const [selectedIndex, setSelectedIndex] = useState(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [batchItems, setBatchItems] = useState([]);
  const [batchLocation, setBatchLocation] = useState('');
  const [batchFormatOverride, setBatchFormatOverride] = useState('auto');
  const [batchDescription, setBatchDescription] = useState('');
  const [exifDetected, setExifDetected] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [editorSaving, setEditorSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [reorderingId, setReorderingId] = useState(null);
  const [statusNotice, setStatusNotice] = useState('');
  const fileInputRef = useRef(null);
  const batchUrlsRef = useRef([]);

  const showNotice = useCallback((message) => {
    setStatusNotice(message);
  }, []);

  useEffect(() => {
    if (!statusNotice) return undefined;
    const timer = window.setTimeout(() => setStatusNotice(''), 4200);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    return () => {
      batchUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      batchUrlsRef.current = [];
    };
  }, []);

  const revokeAllBatchPreviews = useCallback(() => {
    batchUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    batchUrlsRef.current = [];
  }, []);

  const loadPhotos = useCallback(async () => {
    try {
      const result = await api.fetchPhotos();
      if (!result.ok) throw new Error(result.error);
      setPhotos(result.data.photos);
      setApiAvailable(true);
      return true;
    } catch {
      setApiAvailable(false);
      setPhotos((current) => (current.length > 0 ? current : DEFAULT_PHOTOS));
      return false;
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const ok = await loadPhotos();
      if (!active || !ok) return;
      if (!getAdminToken()) return;

      try {
        const res = await api.checkAdminSession();
        if (!active) return;
        if (res.ok) {
          setIsAdmin(true);
          setUsingDefaultPassword(Boolean(res.data.usingDefaultPassword));
        } else {
          clearAdminToken();
        }
      } catch {
        // Ignore silent auth check errors
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [loadPhotos]);

  const visibleFormats = useMemo(() => {
    if (isAdmin) return FILTER_FORMATS;
    const present = new Set(photos.map((p) => p.format));
    return ['Tous', ...FORMAT_OPTIONS.filter((fmt) => present.has(fmt))];
  }, [photos, isAdmin]);

  const effectiveFormat = visibleFormats.includes(activeFormat) ? activeFormat : 'Tous';

  const availableLocations = useMemo(() => {
    const locSet = new Set();
    for (const p of photos) {
      const loc = String(p.location || '').trim();
      if (loc) locSet.add(loc);
    }
    return Array.from(locSet).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      if (effectiveFormat !== 'Tous' && photo.format !== effectiveFormat) {
        return false;
      }
      if (activeLocation && String(photo.location || '').trim() !== activeLocation) {
        return false;
      }
      return true;
    });
  }, [photos, effectiveFormat, activeLocation]);

  const isFiltered = effectiveFormat !== 'Tous' || activeLocation !== '';

  const selectedPhoto =
    selectedIndex !== null && selectedIndex < filteredPhotos.length
      ? filteredPhotos[selectedIndex]
      : null;

  const goPrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return prev === 0 ? filteredPhotos.length - 1 : prev - 1;
    });
  }, [filteredPhotos.length]);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return prev === filteredPhotos.length - 1 ? 0 : prev + 1;
    });
  }, [filteredPhotos.length]);

  const anyOverlayOpen =
    selectedIndex !== null || loginModalOpen || editorOpen || Boolean(deleteTarget);

  useEffect(() => {
    if (!anyOverlayOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyOverlayOpen]);

  const resetFileSelection = useCallback(() => {
    revokeAllBatchPreviews();
    setBatchItems([]);
    setExifDetected(false);
    setBatchLocation('');
    setBatchFormatOverride('auto');
    setBatchDescription('');
    setUploadProgress({ current: 0, total: 0 });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [revokeAllBatchPreviews]);

  const closeEditorModal = useCallback(() => {
    if (editorSaving) return;
    setEditorOpen(false);
    setEditingPhoto(null);
    resetFileSelection();
    setEditorError('');
  }, [editorSaving, resetFileSelection]);

  useEffect(() => {
    if (!anyOverlayOpen) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        if (deleteTarget) {
          if (!deleteLoading) setDeleteTarget(null);
          return;
        }
        if (editorOpen) {
          closeEditorModal();
          return;
        }
        if (loginModalOpen) {
          if (!loginLoading) setLoginModalOpen(false);
          return;
        }
        if (selectedIndex !== null) {
          setSelectedIndex(null);
        }
        return;
      }

      if (selectedIndex !== null && !deleteTarget && !editorOpen && !loginModalOpen) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    anyOverlayOpen,
    deleteTarget,
    deleteLoading,
    editorOpen,
    closeEditorModal,
    loginModalOpen,
    loginLoading,
    selectedIndex,
    goPrev,
    goNext,
  ]);

  const handleSessionExpired = useCallback(() => {
    clearAdminToken();
    setIsAdmin(false);
    setUsingDefaultPassword(false);
    setEditorOpen(false);
    setDeleteTarget(null);
    setLoginModalOpen(true);
    setLoginError('Session expirée. Reconnectez-vous pour continuer.');
  }, []);

  const handleOpenLogin = () => {
    setLoginError('');
    setPasswordInput('');
    setLoginModalOpen(true);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!apiAvailable) {
      setLoginError('Le serveur API ne répond pas sur cet aperçu statique.');
      return;
    }
    if (!passwordInput.trim()) {
      setLoginError('Entrez le mot de passe administrateur.');
      return;
    }

    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await api.loginAdmin(passwordInput);
      if (res.status === 429) {
        setLoginError(res.error || 'Trop de tentatives de connexion. Patientez quelques minutes.');
        return;
      }
      if (!res.ok || !res.data.token) {
        setLoginError(res.error || 'Connexion refusée.');
        return;
      }
      setAdminToken(res.data.token);
      setIsAdmin(true);
      setUsingDefaultPassword(Boolean(res.data.usingDefaultPassword));
      setLoginModalOpen(false);
      setPasswordInput('');
      showNotice('Mode gestion activé.');
    } catch {
      setApiAvailable(false);
      setLoginError('Impossible de joindre le serveur API.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setIsAdmin(false);
    setUsingDefaultPassword(false);
    setEditorOpen(false);
    setDeleteTarget(null);
    showNotice('Déconnecté du mode gestion.');
  };

  const openCreateModal = () => {
    setEditingPhoto(null);
    setFormState(EMPTY_FORM);
    resetFileSelection();
    setEditorError('');
    setEditorOpen(true);
  };

  const openEditModal = (photo) => {
    setEditingPhoto(photo);
    setFormState({
      title: photo.title || '',
      camera: photo.camera || '',
      format: FORMAT_OPTIONS.includes(photo.format) ? photo.format : 'Numérique',
      location: photo.location || '',
      description: photo.description || '',
    });
    resetFileSelection();
    setEditorError('');
    setEditorOpen(true);
  };

  const handleFileChange = async (e) => {
    const { items, previewUrls, error } = await preparePhotoFiles(e.target.files, {
      singleOnly: Boolean(editingPhoto),
    });
    if (error) setEditorError(error);
    else setEditorError('');
    if (items.length === 0) return;

    revokeAllBatchPreviews();
    batchUrlsRef.current.push(...previewUrls);
    setBatchItems(items);

    if (items.length === 1) {
      const single = items[0];
      setExifDetected(single.hasExif);
      setFormState((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : single.title,
        camera: single.camera || prev.camera,
        format: editingPhoto ? prev.format : single.format,
      }));
    } else {
      setExifDetected(items.some((item) => item.hasExif));
    }
  };

  const removeBatchItem = (key) => {
    setBatchItems((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        batchUrlsRef.current = batchUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      const next = prev.filter((item) => item.key !== key);
      if (next.length === 1) {
        const only = next[0];
        setFormState((f) => ({
          ...f,
          title: only.title,
          camera: only.camera,
          format: only.format,
        }));
      }
      return next;
    });
  };

  const updateBatchItemTitle = (key, nextTitle) => {
    setBatchItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, title: nextTitle } : item))
    );
  };

  const isMultiBatch = !editingPhoto && batchItems.length > 1;

  const handleEditorSubmit = async (e) => {
    e.preventDefault();

    if (isMultiBatch) {
      const pendingItems = batchItems.filter((item) => item.status !== 'done');
      if (pendingItems.length === 0) return;

      setEditorSaving(true);
      setEditorError('');
      setUploadProgress({ current: 0, total: pendingItems.length });

      let successCount = 0;
      let failedCount = 0;

      for (let i = 0; i < pendingItems.length; i += 1) {
        const item = pendingItems[i];
        setUploadProgress({ current: i + 1, total: pendingItems.length });
        setBatchItems((prev) =>
          prev.map((entry) =>
            entry.key === item.key ? { ...entry, status: 'uploading', error: '' } : entry
          )
        );

        try {
          const body = new FormData();
          body.append('title', item.title.trim() || cleanFilenameTitle(item.file.name));
          body.append('camera', item.camera.trim());
          body.append('format', batchFormatOverride === 'auto' ? item.format : batchFormatOverride);
          body.append('location', batchLocation.trim());
          body.append('description', batchDescription.trim());
          body.append('image', item.file);

          const res = await api.createPhoto(body);
          if (res.unauthorized) {
            setEditorSaving(false);
            handleSessionExpired();
            return;
          }
          if (!res.ok || !res.data.photo) {
            failedCount += 1;
            setBatchItems((prev) =>
              prev.map((entry) =>
                entry.key === item.key
                  ? { ...entry, status: 'error', error: res.error || 'Échec de l’envoi' }
                  : entry
              )
            );
            continue;
          }

          successCount += 1;
          setPhotos((prev) => [res.data.photo, ...prev]);
          setBatchItems((prev) =>
            prev.map((entry) =>
              entry.key === item.key ? { ...entry, status: 'done', error: '' } : entry
            )
          );
        } catch {
          failedCount += 1;
          setBatchItems((prev) =>
            prev.map((entry) =>
              entry.key === item.key
                ? { ...entry, status: 'error', error: 'Erreur réseau' }
                : entry
            )
          );
        }
      }

      setEditorSaving(false);

      if (failedCount === 0 && successCount > 0) {
        showNotice(`${successCount} photos ajoutées à la galerie.`);
        setEditorOpen(false);
        resetFileSelection();
      } else {
        setEditorError(`${successCount} envoyée(s), ${failedCount} en erreur. Corrigez ou réessayez.`);
      }
      return;
    }

    const cleanTitle = formState.title.trim();
    const singleFile = batchItems[0]?.file || null;

    if (!cleanTitle) {
      setEditorError('Le titre est obligatoire.');
      return;
    }
    if (!editingPhoto && !singleFile) {
      setEditorError('Sélectionnez au moins une image à téléverser.');
      return;
    }

    setEditorSaving(true);
    setEditorError('');

    try {
      const body = new FormData();
      body.append('title', cleanTitle);
      body.append('camera', formState.camera.trim());
      body.append('format', formState.format);
      body.append('location', formState.location.trim());
      body.append('description', formState.description.trim());
      if (singleFile) body.append('image', singleFile);

      const res = editingPhoto
        ? await api.updatePhoto(editingPhoto.id, body)
        : await api.createPhoto(body);

      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (!res.ok || !res.data.photo) {
        setEditorError(res.error || 'Enregistrement impossible.');
        return;
      }

      if (editingPhoto) {
        setPhotos((prev) => prev.map((item) => (item.id === res.data.photo.id ? res.data.photo : item)));
        showNotice(`Photo « ${res.data.photo.title} » mise à jour.`);
      } else {
        setPhotos((prev) => [res.data.photo, ...prev]);
        showNotice(`Photo « ${res.data.photo.title} » ajoutée à la galerie.`);
      }

      setEditorOpen(false);
      setEditingPhoto(null);
      resetFileSelection();
    } catch {
      setEditorError('Erreur réseau lors de la communication avec le serveur.');
    } finally {
      setEditorSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError('');

    try {
      const res = await api.deletePhoto(deleteTarget.id);
      if (res.unauthorized) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        setDeleteError(res.error || 'Suppression impossible.');
        return;
      }

      const removedTitle = deleteTarget.title;
      setPhotos((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setSelectedIndex(null);
      setDeleteTarget(null);
      showNotice(`Photo « ${removedTitle} » supprimée.`);
    } catch {
      setDeleteError('Erreur réseau lors de la suppression.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleMovePhoto = async (photoId, direction) => {
    if (isFiltered || reorderingId !== null) return;
    const currentIdx = photos.findIndex((p) => p.id === photoId);
    if (currentIdx === -1) return;
    const targetIdx = currentIdx + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;

    const previousPhotos = photos;
    const reordered = [...photos];
    const [moved] = reordered.splice(currentIdx, 1);
    reordered.splice(targetIdx, 0, moved);

    setPhotos(reordered);
    setReorderingId(photoId);

    try {
      const res = await api.reorderPhotos(reordered.map((p) => p.id));
      if (res.unauthorized) {
        setPhotos(previousPhotos);
        handleSessionExpired();
        return;
      }
      if (!res.ok) {
        setPhotos(previousPhotos);
        showNotice(res.error || 'Impossible de réorganiser la galerie.');
        return;
      }
      if (Array.isArray(res.data.photos)) {
        setPhotos(res.data.photos);
      }
    } catch {
      setPhotos(previousPhotos);
      showNotice('Erreur réseau lors de la réorganisation.');
    } finally {
      setReorderingId(null);
    }
  };

  const markImageFailed = (id) => {
    setFailedImages((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const resetFilters = () => {
    setActiveFormat('Tous');
    setActiveLocation('');
    setSelectedIndex(null);
  };

  const openDeleteModal = (photo) => {
    setDeleteError('');
    setDeleteTarget(photo);
  };

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 relative">
      {safelightMode && <SafelightOverlay onDeactivate={deactivateSafelight} />}

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between relative z-10"
      >
        <div
          className={`space-y-3 border-l-2 pl-5 sm:pl-6 transition-colors ${
            safelightMode ? 'border-[#ff4d4d]' : 'border-accentPink'
          }`}
        >
          <p
            onDoubleClick={activateSafelight}
            title="Astuce labo : double-cliquez ici"
            className={`font-mono text-xs uppercase tracking-widest cursor-pointer select-none ${
              safelightMode ? 'text-[#ff6b5a]' : 'text-accentPink'
            }`}
          >
            Photographie
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
            Chambre Noire
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-inkSecondary leading-relaxed">
            {photos.length} photo{photos.length > 1 ? 's' : ''} prises surtout au Nikon D5300, entre La Réunion et Montpellier. La photo m&apos;a aussi donné l&apos;idée de quelques projets de code : un script Python de tri par dates EXIF et les 34 panoramas d&apos;IUT Guessr.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-end shrink-0">
          {!isAdmin ? (
            <button
              type="button"
              onClick={handleOpenLogin}
              className="surface-card inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-accentPink/60 transition-colors cursor-pointer"
            >
              <Lock size={13} className="text-accentPink" />
              Gérer
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-accentPink text-onAccentPink font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Plus size={15} />
                Ajouter
              </button>
              <Link
                to="/admin"
                className="surface-card inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-accentGreen/60 transition-colors"
              >
                <Settings size={13} className="text-accentGreen" />
                Admin
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Quitter le mode gestion"
                className="surface-card inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
              >
                <LogOut size={13} />
                Quitter
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {isAdmin && usingDefaultPassword && (
        <div className="surface-card mb-5 px-4 py-3 flex items-start gap-3 border-amber-500/50 text-xs sm:text-sm text-inkPrimary">
          <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
          <p className="text-inkSecondary">
            Mot de passe par défaut actif. Pensez à configurer un mot de passe dédié sur le serveur.
          </p>
        </div>
      )}

      {isAdmin && (
        <div className="surface-card mb-6 px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-accentGreen/40">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-inkSecondary">
            <span className="inline-block h-2 w-2 rounded-full bg-accentGreen shrink-0" />
            <span className="font-mono text-xs uppercase tracking-wider text-inkPrimary">
              Mode gestion actif
            </span>
            <span className="hidden md:inline text-inkMuted">
              Ajoutez une ou plusieurs photos depuis votre téléphone, réordonnez ou éditez les clichés.
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-inkMuted">
            <span>
              {photos.length} photo{photos.length > 1 ? 's' : ''} en base
            </span>
            <Link to="/admin" className="text-accentGreen hover:underline">
              Ouvrir /admin
            </Link>
          </div>
        </div>
      )}

      <AnimatePresence>
        {statusNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="status"
            className="surface-card mb-6 px-4 py-2.5 flex items-center justify-between gap-3 border-accentPink/50 text-xs sm:text-sm text-inkPrimary"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice('')}
              aria-label="Fermer la notification"
              className="text-inkMuted hover:text-inkPrimary cursor-pointer"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {photos.length > 0 && (
        <PhotoFilterBar
          visibleFormats={visibleFormats}
          activeFormat={effectiveFormat}
          onSelectFormat={(fmt) => {
            setActiveFormat(fmt);
            setSelectedIndex(null);
          }}
          availableLocations={availableLocations}
          activeLocation={activeLocation}
          onToggleLocation={(loc) => {
            setActiveLocation((prev) => (prev === loc ? '' : loc));
            setSelectedIndex(null);
          }}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          filteredCount={filteredPhotos.length}
          totalCount={photos.length}
          isFiltered={isFiltered}
          onResetFilters={resetFilters}
        />
      )}

      {photos.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-inkPrimary">
            Aucune photo dans la galerie
          </p>
          <p className="text-sm text-inkSecondary">
            Ajoutez un premier cliché depuis le mode gestion.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accentPink text-onAccentPink font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <ImagePlus size={16} />
              Ajouter une photo
            </button>
          )}
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-inkPrimary">
            Aucun cliché pour ce filtre
          </p>
          <p className="text-sm text-inkSecondary">
            Essayez un autre format ou réinitialisez les filtres actifs.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accentPink text-onAccentPink font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer"
          >
            Voir toute la galerie
          </button>
        </div>
      ) : viewMode === 'contact' ? (
        <ContactSheetView
          photos={filteredPhotos}
          failedImages={failedImages}
          safelightMode={safelightMode}
          onSelectIndex={setSelectedIndex}
          onImageError={markImageFailed}
        />
      ) : (
        <PhotoGridView
          photos={filteredPhotos}
          allPhotos={photos}
          failedImages={failedImages}
          safelightMode={safelightMode}
          isAdmin={isAdmin}
          isFiltered={isFiltered}
          reorderingId={reorderingId}
          onSelectIndex={setSelectedIndex}
          onImageError={markImageFailed}
          onMovePhoto={handleMovePhoto}
          onEditPhoto={openEditModal}
          onDeletePhoto={openDeleteModal}
        />
      )}

      <PhotoLightbox
        photo={selectedPhoto}
        selectedIndex={selectedIndex}
        totalCount={filteredPhotos.length}
        safelightMode={safelightMode}
        isAdmin={isAdmin}
        onClose={() => setSelectedIndex(null)}
        onPrev={goPrev}
        onNext={goNext}
        onImageError={markImageFailed}
        onEdit={openEditModal}
        onDelete={openDeleteModal}
      />

      <PhotoLoginModal
        isOpen={loginModalOpen}
        apiAvailable={apiAvailable}
        passwordInput={passwordInput}
        loginError={loginError}
        loginLoading={loginLoading}
        onPasswordChange={setPasswordInput}
        onSubmit={handleLoginSubmit}
        onRetry={loadPhotos}
        onClose={() => setLoginModalOpen(false)}
      />

      <PhotoEditorModal
        isOpen={editorOpen}
        editingPhoto={editingPhoto}
        formState={formState}
        onFormChange={setFormState}
        batchItems={batchItems}
        isMultiBatch={isMultiBatch}
        batchLocation={batchLocation}
        onBatchLocationChange={setBatchLocation}
        batchFormatOverride={batchFormatOverride}
        onBatchFormatOverrideChange={setBatchFormatOverride}
        batchDescription={batchDescription}
        onBatchDescriptionChange={setBatchDescription}
        exifDetected={exifDetected}
        editorError={editorError}
        editorSaving={editorSaving}
        uploadProgress={uploadProgress}
        fileInputRef={fileInputRef}
        onFileChange={handleFileChange}
        onRemoveBatchItem={removeBatchItem}
        onUpdateBatchItemTitle={updateBatchItemTitle}
        onSubmit={handleEditorSubmit}
        onClose={closeEditorModal}
      />

      <PhotoDeleteModal
        target={deleteTarget}
        loading={deleteLoading}
        error={deleteError}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
