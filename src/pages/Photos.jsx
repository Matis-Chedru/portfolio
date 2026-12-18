import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

const TOKEN_STORAGE_KEY = 'portfolio_photo_admin_token';
const FORMAT_OPTIONS = ['Numérique', 'Argentique', 'Smartphone'];

const DEFAULT_PHOTOS = [
  { id: 1, title: 'Paragliding Sky', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/paragliding-sky.webp', is_uploaded: 0 },
  { id: 2, title: 'Paragliding Sunset', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/180s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/paragliding-sunset.webp', is_uploaded: 0 },
  { id: 3, title: 'Golden Horizon', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/2000s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/golden-horizon.webp', is_uploaded: 0 },
  { id: 4, title: 'West Coast', camera: 'Nikon D5300 · 42mm · f/4.5 · 1/250s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/west-coast.webp', is_uploaded: 0 },
  { id: 5, title: 'Silhouette Branches', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/125s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/silhouette-branches.webp', is_uploaded: 0 },
  { id: 6, title: 'Ocean Sun', camera: 'Nikon D5300 · 140mm · f/11 · 1/500s · ISO 400', format: 'Numérique', location: '', description: '', src: '/photos/ocean-sun.webp', is_uploaded: 0 },
  { id: 7, title: 'Hill Dusk', camera: 'iPhone 11 · 4.25mm · f/1.8 · 1/1200s · ISO 32', format: 'Smartphone', location: '', description: '', src: '/photos/hill-dusk.webp', is_uploaded: 0 },
  { id: 8, title: 'Fire Clouds', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 110', format: 'Numérique', location: '', description: '', src: '/photos/fire-clouds.webp', is_uploaded: 0 },
  { id: 9, title: 'Palm Dusk', camera: 'Nikon D5300', format: 'Numérique', location: '', description: '', src: '/photos/palm-dusk.webp', is_uploaded: 0 },
  { id: 10, title: 'Palm Silhouette', camera: 'Nikon D5300', format: 'Numérique', location: '', description: '', src: '/photos/palm-silhouette.webp', is_uploaded: 0 },
  { id: 11, title: 'Dusk Clouds', camera: 'Nikon D5300', format: 'Numérique', location: '', description: '', src: '/photos/dusk-clouds.webp', is_uploaded: 0 },
  { id: 12, title: 'Palm Twilight', camera: 'Nikon D5300', format: 'Numérique', location: '', description: '', src: '/photos/palm-twilight.webp', is_uploaded: 0 },
  { id: 13, title: 'Whale Surface', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/1500s · ISO 220', format: 'Numérique', location: '', description: '', src: '/photos/whale-surface.webp', is_uploaded: 0 },
  { id: 14, title: 'Sea Turtle Blue', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/750s · ISO 220', format: 'Numérique', location: '', description: '', src: '/photos/sea-turtle-blue.webp', is_uploaded: 0 },
  { id: 15, title: 'Sea Turtle Swim', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/750s · ISO 200', format: 'Numérique', location: '', description: '', src: '/photos/sea-turtle-swim.webp', is_uploaded: 0 },
  { id: 16, title: 'Tropical Bird', camera: 'Nikon D5300 · 140mm · f/8.0 · 1/1000s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/tropical-bird.webp', is_uploaded: 0 },
  { id: 17, title: 'Waves Cliff', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/2000s · ISO 100', format: 'Numérique', location: '', description: '', src: '/photos/waves-cliff.webp', is_uploaded: 0 },
];

const EMPTY_FORM = {
  title: '',
  camera: '',
  format: 'Numérique',
  location: '',
  description: '',
};

function readStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export default function Photos() {
  const [photos, setPhotos] = useState(DEFAULT_PHOTOS);
  const [loading, setLoading] = useState(true);
  const [apiAvailable, setApiAvailable] = useState(true);

  const [selectedIndex, setSelectedIndex] = useState(null);

  const [authToken, setAuthToken] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [editorError, setEditorError] = useState('');
  const [editorSaving, setEditorSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [statusNotice, setStatusNotice] = useState('');
  const fileInputRef = useRef(null);

  const showNotice = useCallback((message) => {
    setStatusNotice(message);
  }, []);

  useEffect(() => {
    if (!statusNotice) return undefined;
    const timer = window.setTimeout(() => setStatusNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const fetchPhotos = useCallback(async () => {
    try {
      const response = await fetch('/api/photos', {
        headers: { Accept: 'application/json' },
      });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        throw new Error('API indisponible');
      }
      const data = await response.json();
      if (!Array.isArray(data.photos)) {
        throw new Error('Réponse invalide');
      }
      setPhotos(data.photos);
      setApiAvailable(true);
      return true;
    } catch {
      setApiAvailable(false);
      setPhotos((current) => (current.length > 0 ? current : DEFAULT_PHOTOS));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const ok = await fetchPhotos();
      if (!active || !ok) return;

      const stored = readStoredToken();
      if (!stored) return;

      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${stored}` },
        });
        if (!active) return;
        if (res.ok) {
          setAuthToken(stored);
          setIsAdmin(true);
        } else {
          writeStoredToken('');
        }
      } catch {
        // Ignore silent auth check errors
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [fetchPhotos]);

  const selectedPhoto =
    selectedIndex !== null && selectedIndex < photos.length ? photos[selectedIndex] : null;

  const goPrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || photos.length === 0) return null;
      return prev === 0 ? photos.length - 1 : prev - 1;
    });
  }, [photos.length]);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || photos.length === 0) return null;
      return prev === photos.length - 1 ? 0 : prev + 1;
    });
  }, [photos.length]);

  const anyModalOpen = loginModalOpen || editorOpen || Boolean(deleteTarget);

  useEffect(() => {
    if (selectedIndex === null || anyModalOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, anyModalOpen, goPrev, goNext]);

  const resetFileSelection = useCallback(() => {
    setSelectedFile(null);
    setFilePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleSessionExpired = useCallback(() => {
    writeStoredToken('');
    setAuthToken('');
    setIsAdmin(false);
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
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        setLoginError(data.error || 'Connexion refusée.');
        return;
      }
      writeStoredToken(data.token);
      setAuthToken(data.token);
      setIsAdmin(true);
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
    writeStoredToken('');
    setAuthToken('');
    setIsAdmin(false);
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

  const closeEditorModal = () => {
    if (editorSaving) return;
    setEditorOpen(false);
    setEditingPhoto(null);
    resetFileSelection();
    setEditorError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setEditorError('Le fichier dépasse la limite de 15 Mo.');
      return;
    }
    setEditorError('');
    setSelectedFile(file);
    setFilePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const handleEditorSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = formState.title.trim();
    if (!cleanTitle) {
      setEditorError('Le titre est obligatoire.');
      return;
    }
    if (!editingPhoto && !selectedFile) {
      setEditorError('Sélectionnez une image à téléverser.');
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
      if (selectedFile) {
        body.append('image', selectedFile);
      }

      const url = editingPhoto ? `/api/photos/${editingPhoto.id}` : '/api/photos';
      const method = editingPhoto ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        body,
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.photo) {
        setEditorError(data.error || 'Enregistrement impossible.');
        return;
      }

      if (editingPhoto) {
        setPhotos((prev) => prev.map((item) => (item.id === data.photo.id ? data.photo : item)));
        showNotice(`Photo « ${data.photo.title} » mise à jour.`);
      } else {
        setPhotos((prev) => [data.photo, ...prev]);
        showNotice(`Photo « ${data.photo.title} » ajoutée à la galerie.`);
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
      const res = await fetch(`/api/photos/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(data.error || 'Suppression impossible.');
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

  const activePreviewSrc = filePreviewUrl || editingPhoto?.src || '';

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-3 border-l-2 border-accentPink pl-5 sm:pl-6">
          <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
            Photographie · La Réunion &amp; Montpellier
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
            Chambre Noire
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-inkSecondary leading-relaxed">
            Une sélection de {photos.length} cliché{photos.length > 1 ? 's' : ''} pris au Nikon D5300 (et parfois au téléphone). Cette passion alimente aussi mon code : c’est elle qui m’a poussé à écrire un script Python d’automatisation EXIF et à photographier 34 panoramas pour IUT Guessr.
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accentPink text-[#110e15] font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Plus size={15} />
                Ajouter une photo
              </button>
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

      {/* Admin active banner */}
      {isAdmin && (
        <div className="surface-card mb-6 px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-accentGreen/40">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-inkSecondary">
            <span className="inline-block h-2 w-2 rounded-full bg-accentGreen" />
            <span className="font-mono text-xs uppercase tracking-wider text-inkPrimary">
              Mode gestion actif
            </span>
            <span className="hidden sm:inline text-inkMuted">
              Ajoutez, modifiez ou supprimez directement les clichés stockés sur le serveur.
            </span>
          </div>
          <span className="font-mono text-[11px] text-inkMuted">
            {photos.length} photo{photos.length > 1 ? 's' : ''} en base
          </span>
        </div>
      )}

      {/* Feedback notice */}
      <AnimatePresence>
        {statusNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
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

      {/* Gallery Grid */}
      {loading ? (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-5 space-y-5">
          {[1, 2, 3, 4, 5, 6].map((slot) => (
            <div
              key={slot}
              className="break-inside-avoid h-64 rounded-xl bg-bgElevated border border-borderSubtle animate-pulse"
            />
          ))}
        </div>
      ) : photos.length === 0 ? (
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
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accentPink text-[#110e15] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <ImagePlus size={16} />
              Ajouter une photo
            </button>
          )}
        </div>
      ) : (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-5 space-y-5">
          {photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.35) }}
              className="break-inside-avoid relative group overflow-hidden rounded-xl bg-bgElevated border border-borderSubtle hover:border-accentPink/60 transition-colors"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                className="block w-full text-left cursor-pointer"
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-[#110e15]/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <h2 className="font-display text-white font-bold text-lg">{photo.title}</h2>
                  <p className="text-[#eb77ba] font-mono text-[11px] uppercase tracking-wider mt-0.5">
                    {photo.format}
                    {photo.location ? ` · ${photo.location}` : ''}
                  </p>
                  {photo.camera && (
                    <p className="text-[#d6d0e0] text-xs mt-1">{photo.camera}</p>
                  )}
                  {photo.description && (
                    <p className="text-[#bdb6c8] text-xs mt-1.5 line-clamp-2">
                      {photo.description}
                    </p>
                  )}
                </div>
              </button>

              {isAdmin && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(photo);
                    }}
                    aria-label={`Modifier ${photo.title}`}
                    title="Modifier"
                    className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-[#eb77ba] hover:text-[#eb77ba] transition-colors cursor-pointer"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteError('');
                      setDeleteTarget(photo);
                    }}
                    aria-label={`Supprimer ${photo.title}`}
                    title="Supprimer"
                    className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-red-400 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Fermer la photo"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Photo précédente"
                className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <figure
              className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                className="max-h-[72vh] max-w-full object-contain rounded-lg shadow-2xl"
              />
              <figcaption className="text-center space-y-1 max-w-2xl px-4">
                <p className="font-display font-bold text-white text-lg">
                  {selectedPhoto.title}
                </p>
                <p className="font-mono text-xs text-white/75 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                  <span className="text-[#eb77ba]">{selectedPhoto.format}</span>
                  {selectedPhoto.camera && (
                    <span className="inline-flex items-center gap-1">
                      <Camera size={12} />
                      {selectedPhoto.camera}
                    </span>
                  )}
                  {selectedPhoto.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {selectedPhoto.location}
                    </span>
                  )}
                </p>
                {selectedPhoto.description && (
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed pt-1">
                    {selectedPhoto.description}
                  </p>
                )}
                {isAdmin && (
                  <div className="pt-2 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(selectedPhoto)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      <Pencil size={12} />
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError('');
                        setDeleteTarget(selectedPhoto);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-200 text-xs hover:bg-red-500/35 transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} />
                      Supprimer
                    </button>
                  </div>
                )}
              </figcaption>
            </figure>

            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Photo suivante"
                className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {loginModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !loginLoading && setLoginModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Connexion administration"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card-solid w-full max-w-md p-6 border border-borderStrong shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink">
                    Administration
                  </p>
                  <h2 className="font-display text-2xl font-bold text-inkPrimary mt-0.5">
                    Gérer la Chambre Noire
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(false)}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-inkMuted hover:text-inkPrimary cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {!apiAvailable ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-bgElevated border border-borderSubtle p-4 text-sm text-inkSecondary space-y-2">
                    <p className="font-medium text-inkPrimary">
                      Mode lecture seule détecté
                    </p>
                    <p className="text-xs leading-relaxed">
                      L’API photo ne répond pas ici (aperçu statique ou serveur Node arrêté). Lancez le serveur backend avec <code className="font-mono text-accentPink">npm run server</code> ou via Docker pour gérer les photos.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => fetchPhotos()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-borderStrong text-xs font-medium text-inkPrimary hover:border-accentPink transition-colors cursor-pointer"
                    >
                      <RefreshCw size={13} />
                      Réessayer
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginModalOpen(false)}
                      className="px-3.5 py-2 rounded-xl bg-bgElevated text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Mot de passe
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      autoFocus
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Entrez le mot de passe administrateur"
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                    />
                  </div>

                  {loginError && (
                    <p className="text-xs text-red-400 font-medium">{loginError}</p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLoginModalOpen(false)}
                      disabled={loginLoading}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="px-4 py-2 rounded-xl bg-accentPink text-[#110e15] text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                    >
                      {loginLoading ? 'Vérification...' : 'Se connecter'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create / Edit Photo Modal */}
      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={closeEditorModal}
            role="dialog"
            aria-modal="true"
            aria-label={editingPhoto ? 'Modifier la photo' : 'Ajouter une photo'}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card-solid w-full max-w-xl my-8 p-6 border border-borderStrong shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink">
                    {editingPhoto ? 'Édition' : 'Nouveau cliché'}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-inkPrimary mt-0.5">
                    {editingPhoto ? 'Modifier la photo' : 'Ajouter une photo'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeEditorModal}
                  disabled={editorSaving}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-inkMuted hover:text-inkPrimary cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleEditorSubmit} className="space-y-4">
                {/* Image upload */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono uppercase tracking-wider text-inkSecondary">
                    {editingPhoto ? 'Image (optionnel pour remplacer)' : 'Fichier image *'}
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {activePreviewSrc && (
                      <img
                        src={activePreviewSrc}
                        alt="Aperçu"
                        className="h-24 w-32 rounded-lg object-cover border border-borderSubtle shrink-0 bg-bgElevated"
                      />
                    )}
                    <label className="flex-1 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-borderStrong bg-bgElevated px-4 py-4 text-center hover:border-accentPink/70 transition-colors cursor-pointer">
                      <Upload size={18} className="text-accentPink" />
                      <span className="text-xs font-medium text-inkPrimary">
                        {selectedFile
                          ? selectedFile.name
                          : editingPhoto
                            ? 'Choisir une nouvelle image'
                            : 'Choisir une photo à importer'}
                      </span>
                      <span className="text-[11px] text-inkMuted">
                        JPG, PNG, WebP ou AVIF (15 Mo max)
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Title + Format */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="photo-title"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Titre *
                    </label>
                    <input
                      id="photo-title"
                      type="text"
                      required
                      maxLength={120}
                      value={formState.title}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Ex. Coucher de soleil à Saint-Leu"
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="photo-format"
                      className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                    >
                      Format
                    </label>
                    <select
                      id="photo-format"
                      value={formState.format}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, format: e.target.value }))
                      }
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary focus:outline-none focus:border-accentPink"
                    >
                      {FORMAT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Camera / EXIF */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="photo-camera"
                    className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                  >
                    Appareil &amp; EXIF
                  </label>
                  <input
                    id="photo-camera"
                    type="text"
                    maxLength={180}
                    value={formState.camera}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, camera: e.target.value }))
                    }
                    placeholder="Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 100"
                    className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                  />
                </div>

                {/* Location */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="photo-location"
                    className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                  >
                    Lieu
                  </label>
                  <input
                    id="photo-location"
                    type="text"
                    maxLength={120}
                    value={formState.location}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, location: e.target.value }))
                    }
                    placeholder="La Réunion, Montpellier..."
                    className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="photo-description"
                    className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                  >
                    Description
                  </label>
                  <textarea
                    id="photo-description"
                    rows={3}
                    maxLength={600}
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Quelques mots sur le contexte ou la prise de vue..."
                    className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink resize-none"
                  />
                </div>

                {editorError && (
                  <p className="text-xs text-red-400 font-medium">{editorError}</p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeEditorModal}
                    disabled={editorSaving}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={editorSaving}
                    className="px-4 py-2 rounded-xl bg-accentPink text-[#110e15] text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                  >
                    {editorSaving
                      ? 'Enregistrement...'
                      : editingPhoto
                        ? 'Enregistrer les modifications'
                        : 'Publier la photo'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !deleteLoading && setDeleteTarget(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Confirmer la suppression"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card-solid w-full max-w-md p-6 border border-borderStrong shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={deleteTarget.src}
                  alt={deleteTarget.title}
                  className="h-16 w-16 rounded-lg object-cover border border-borderSubtle shrink-0"
                />
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-inkPrimary">
                    Supprimer « {deleteTarget.title} » ?
                  </h2>
                  <p className="text-xs text-inkSecondary leading-relaxed">
                    {deleteTarget.is_uploaded === 1
                      ? 'Cette photo sera retirée de la base SQLite et son fichier téléversé sera effacé du serveur.'
                      : 'Cette photo sera retirée de la galerie SQLite (le fichier statique d’origine reste intact).'}
                  </p>
                </div>
              </div>

              {deleteError && (
                <p className="text-xs text-red-400 font-medium">{deleteError}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleteLoading}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleteLoading}
                  className="px-4 py-2 rounded-xl bg-red-500 text-white text-xs font-semibold hover:bg-red-600 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {deleteLoading ? 'Suppression...' : 'Supprimer'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
