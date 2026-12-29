import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import exifr from 'exifr';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  Flame,
  ImageOff,
  ImagePlus,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useEasterEggs } from '../context/EasterEggContext';
import {
  clearAdminToken,
  getAdminToken,
  getAuthHeaders,
  setAdminToken,
} from '../utils/adminAuth';

const FORMAT_OPTIONS = ['Numérique', 'Argentique', 'Smartphone'];
const FILTER_FORMATS = ['Tous', ...FORMAT_OPTIONS];
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const SMARTPHONE_RE =
  /iphone|samsung|pixel|xiaomi|oneplus|huawei|oppo|realme|redmi|poco|galaxy|sm-/i;

const DEFAULT_PHOTOS = [
  { id: 1, title: 'Paragliding Sky', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/paragliding-sky.webp', is_uploaded: 0 },
  { id: 2, title: 'Paragliding Sunset', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/180s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/paragliding-sunset.webp', is_uploaded: 0 },
  { id: 3, title: 'Golden Horizon', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/2000s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/golden-horizon.webp', is_uploaded: 0 },
  { id: 4, title: 'West Coast', camera: 'Nikon D5300 · 42mm · f/4.5 · 1/250s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/west-coast.webp', is_uploaded: 0 },
  { id: 5, title: 'Silhouette Branches', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/125s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/silhouette-branches.webp', is_uploaded: 0 },
  { id: 6, title: 'Ocean Sun', camera: 'Nikon D5300 · 140mm · f/11 · 1/500s · ISO 400', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/ocean-sun.webp', is_uploaded: 0 },
  { id: 7, title: 'Hill Dusk', camera: 'iPhone 11 · 4.25mm · f/1.8 · 1/1200s · ISO 32', format: 'Smartphone', location: 'La Réunion', description: '', src: '/photos/hill-dusk.webp', is_uploaded: 0 },
  { id: 8, title: 'Fire Clouds', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/250s · ISO 110', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/fire-clouds.webp', is_uploaded: 0 },
  { id: 9, title: 'Palm Dusk', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/palm-dusk.webp', is_uploaded: 0 },
  { id: 10, title: 'Palm Silhouette', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/palm-silhouette.webp', is_uploaded: 0 },
  { id: 11, title: 'Dusk Clouds', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/dusk-clouds.webp', is_uploaded: 0 },
  { id: 12, title: 'Palm Twilight', camera: 'Nikon D5300', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/palm-twilight.webp', is_uploaded: 0 },
  { id: 13, title: 'Whale Surface', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/1500s · ISO 220', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/whale-surface.webp', is_uploaded: 0 },
  { id: 14, title: 'Sea Turtle Blue', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/750s · ISO 220', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/sea-turtle-blue.webp', is_uploaded: 0 },
  { id: 15, title: 'Sea Turtle Swim', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/750s · ISO 200', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/sea-turtle-swim.webp', is_uploaded: 0 },
  { id: 16, title: 'Tropical Bird', camera: 'Nikon D5300 · 140mm · f/8.0 · 1/1000s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/tropical-bird.webp', is_uploaded: 0 },
  { id: 17, title: 'Waves Cliff', camera: 'Nikon D5300 · 140mm · f/5.6 · 1/2000s · ISO 100', format: 'Numérique', location: 'La Réunion', description: '', src: '/photos/waves-cliff.webp', is_uploaded: 0 },
];

const EMPTY_FORM = {
  title: '',
  camera: '',
  format: 'Numérique',
  location: '',
  description: '',
};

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
      return {
        title: fallbackTitle,
        camera: '',
        format: 'Numérique',
        hasExif: false,
      };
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
    return {
      title: fallbackTitle,
      camera: '',
      format: 'Numérique',
      hasExif: false,
    };
  }
}

function formatFrameCode(index) {
  const num = String(index + 1).padStart(2, '0');
  return `${num}A`;
}

function shortExifLabel(camera) {
  if (!camera) return 'EXIF N/A';
  const parts = String(camera).split('·').map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 2) return parts.join(' · ');
  return parts.slice(1, 4).join(' ');
}

function SprocketRow({ count = 14 }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-2 px-2 sm:px-3 py-1.5 overflow-hidden"
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="h-3 w-4 sm:w-5 rounded-[3px] bg-[#1d191e] border border-white/10 shrink-0"
        />
      ))}
    </div>
  );
}

export default function Photos() {
  useDocumentTitle('Chambre Noire');
  const [searchParams, setSearchParams] = useSearchParams();
  const { unlockEgg } = useEasterEggs();

  const [photos, setPhotos] = useState(DEFAULT_PHOTOS);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [failedImages, setFailedImages] = useState(() => new Set());

  // Visitor filters & view mode
  const [activeFormat, setActiveFormat] = useState('Tous');
  const [activeLocation, setActiveLocation] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'contact'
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

  // Typing "35mm" or "kodak" on /photographie toggles darkroom red safelight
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

  // Lightbox
  const [selectedIndex, setSelectedIndex] = useState(null);
  const touchStartRef = useRef({ x: 0, y: 0 });

  // Auth
  const [isAdmin, setIsAdmin] = useState(false);
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Add / Edit modal (supports single edit or single/multi mobile upload)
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

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Reordering state
  const [reorderingId, setReorderingId] = useState(null);

  // Notices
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

  // Revoke object URLs on unmount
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
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const ok = await fetchPhotos();
      if (!active || !ok) return;

      const stored = getAdminToken();
      if (!stored) return;

      try {
        const res = await fetch('/api/auth/me', {
          headers: getAuthHeaders(),
        });
        if (!active) return;
        if (res.ok) {
          const meData = await res.json().catch(() => ({}));
          setIsAdmin(true);
          setUsingDefaultPassword(Boolean(meData.usingDefaultPassword));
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
  }, [fetchPhotos]);

  // Dynamic location chips from photos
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
      if (activeFormat !== 'Tous' && photo.format !== activeFormat) {
        return false;
      }
      if (activeLocation && String(photo.location || '').trim() !== activeLocation) {
        return false;
      }
      return true;
    });
  }, [photos, activeFormat, activeLocation]);

  const isFiltered = activeFormat !== 'Tous' || activeLocation !== '';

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

  // Lock body scroll when lightbox or any modal is open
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

  // Global keyboard handler: Escape closes ANY open modal, Arrows navigate lightbox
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
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setLoginError(
          data.error || 'Trop de tentatives de connexion. Patientez quelques minutes.'
        );
        return;
      }
      if (!res.ok || !data.token) {
        setLoginError(data.error || 'Connexion refusée.');
        return;
      }
      setAdminToken(data.token);
      setIsAdmin(true);
      setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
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
    const pickedFiles = Array.from(e.target.files || []);
    if (pickedFiles.length === 0) return;

    const oversized = pickedFiles.filter((file) => file.size > MAX_UPLOAD_BYTES);
    const validFiles = pickedFiles.filter((file) => file.size <= MAX_UPLOAD_BYTES);

    if (oversized.length > 0 && validFiles.length === 0) {
      setEditorError('Chaque image doit faire moins de 20 Mo.');
      return;
    }

    setEditorError(
      oversized.length > 0
        ? `${oversized.length} fichier(s) ignoré(s) car supérieur(s) à 20 Mo.`
        : ''
    );

    const filesToProcess = editingPhoto ? [validFiles[0]] : validFiles;

    revokeAllBatchPreviews();

    const parsedItems = await Promise.all(
      filesToProcess.map(async (file, idx) => {
        const previewUrl = URL.createObjectURL(file);
        batchUrlsRef.current.push(previewUrl);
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

    setBatchItems(parsedItems);

    if (parsedItems.length === 1) {
      const single = parsedItems[0];
      setExifDetected(single.hasExif);
      setFormState((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : single.title,
        camera: single.camera || prev.camera,
        format: editingPhoto ? prev.format : single.format,
      }));
    } else {
      setExifDetected(parsedItems.some((item) => item.hasExif));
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

    // Multi-photo sequential batch upload
    if (isMultiBatch) {
      const pendingItems = batchItems.filter((item) => item.status !== 'done');
      if (pendingItems.length === 0) return;

      setEditorSaving(true);
      setEditorError('');
      setUploadProgress({ current: 0, total: pendingItems.length });

      let successCount = 0;
      let failedCount = 0;
      const uploadedPhotos = [];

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
          body.append(
            'format',
            batchFormatOverride === 'auto' ? item.format : batchFormatOverride
          );
          body.append('location', batchLocation.trim());
          body.append('description', batchDescription.trim());
          body.append('image', item.file);

          const res = await fetch('/api/photos', {
            method: 'POST',
            headers: getAuthHeaders(),
            body,
          });

          if (res.status === 401) {
            setEditorSaving(false);
            handleSessionExpired();
            return;
          }

          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.photo) {
            failedCount += 1;
            setBatchItems((prev) =>
              prev.map((entry) =>
                entry.key === item.key
                  ? { ...entry, status: 'error', error: data.error || 'Échec de l’envoi' }
                  : entry
              )
            );
            continue;
          }

          successCount += 1;
          uploadedPhotos.push(data.photo);
          setPhotos((prev) => [data.photo, ...prev]);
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
        showNotice(`${uploadedPhotos.length} photos ajoutées à la galerie.`);
        setEditorOpen(false);
        resetFileSelection();
      } else {
        setEditorError(
          `${successCount} envoyée(s), ${failedCount} en erreur. Corrigez ou réessayez.`
        );
      }
      return;
    }

    // Single photo create or edit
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
      if (singleFile) {
        body.append('image', singleFile);
      }

      const url = editingPhoto ? `/api/photos/${editingPhoto.id}` : '/api/photos';
      const method = editingPhoto ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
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
        headers: getAuthHeaders(),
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
      const res = await fetch('/api/photos/reorder', {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: reordered.map((p) => p.id) }),
      });

      if (res.status === 401) {
        setPhotos(previousPhotos);
        handleSessionExpired();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPhotos(previousPhotos);
        showNotice(data.error || 'Impossible de réorganiser la galerie.');
        return;
      }
      if (Array.isArray(data.photos)) {
        setPhotos(data.photos);
      }
    } catch {
      setPhotos(previousPhotos);
      showNotice('Erreur réseau lors de la réorganisation.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleLightboxTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLightboxTouchEnd = (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch || filteredPhotos.length <= 1) return;
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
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

  const singlePreviewSrc = batchItems[0]?.previewUrl || editingPhoto?.src || '';

  const contactStrips = useMemo(() => {
    const strips = [];
    for (let i = 0; i < filteredPhotos.length; i += 4) {
      strips.push({
        stripIndex: Math.floor(i / 4),
        startIndex: i,
        items: filteredPhotos.slice(i, i + 4),
      });
    }
    return strips;
  }, [filteredPhotos]);

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 relative">
      {/* Darkroom red inactinique safelight overlay */}
      {safelightMode && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[5] pointer-events-none transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle at 50% 18%, rgba(210, 26, 26, 0.24), rgba(52, 4, 4, 0.72) 70%, rgba(18, 0, 0, 0.88))',
              mixBlendMode: 'multiply',
            }}
          />
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[6] pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 25% 15%, rgba(255, 68, 42, 0.14), transparent 55%), radial-gradient(ellipse at 80% 75%, rgba(185, 18, 18, 0.16), transparent 58%)',
            }}
          />
          <div className="fixed bottom-5 right-5 z-[45] flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#240606]/95 border border-[#ff4d4d]/45 text-[#ffd9d9] shadow-2xl backdrop-blur-md">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff3b30] animate-pulse shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs flex items-center gap-1.5">
              <Flame size={13} className="text-[#ff6b5a]" />
              Lampe inactinique active
            </span>
            <button
              type="button"
              onClick={deactivateSafelight}
              className="px-2.5 py-1 rounded-full bg-[#ff4d4d]/20 hover:bg-[#ff4d4d]/35 border border-[#ff4d4d]/50 text-[11px] font-mono text-white transition-colors cursor-pointer"
            >
              Rallumer la lumière
            </button>
          </div>
        </>
      )}

      {/* Header */}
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

      {/* Default password warning */}
      {isAdmin && usingDefaultPassword && (
        <div className="surface-card mb-5 px-4 py-3 flex items-start gap-3 border-amber-500/50 text-xs sm:text-sm text-inkPrimary">
          <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
          <p className="text-inkSecondary">
            Mot de passe par défaut actif. Pensez à configurer un mot de passe dédié sur le serveur.
          </p>
        </div>
      )}

      {/* Admin active banner */}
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

      {/* Feedback notice */}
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

      {/* Visitor Filter Bar */}
      {photos.length > 0 && (
        <div className="mb-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par format">
              {FILTER_FORMATS.map((fmt) => {
                const pressed = activeFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => {
                      setActiveFormat(fmt);
                      setSelectedIndex(null);
                    }}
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

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center p-1 rounded-xl border border-borderSubtle bg-bgElevated/70"
                role="group"
                aria-label="Mode d'affichage de la galerie"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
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
                  onClick={() => setViewMode('contact')}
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
                {filteredPhotos.length} cliché{filteredPhotos.length > 1 ? 's' : ''}
                {isFiltered ? ` sur ${photos.length}` : ''}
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
                    onClick={() => {
                      setActiveLocation((prev) => (prev === loc ? '' : loc));
                      setSelectedIndex(null);
                    }}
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
                  onClick={() => {
                    setActiveFormat('Tous');
                    setActiveLocation('');
                    setSelectedIndex(null);
                  }}
                  className="ml-1 px-2.5 py-1 rounded-full text-[11px] font-mono text-inkMuted hover:text-inkPrimary underline cursor-pointer"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Gallery Grid */}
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
            onClick={() => {
              setActiveFormat('Tous');
              setActiveLocation('');
              setSelectedIndex(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accentPink text-onAccentPink font-semibold text-xs hover:opacity-90 transition-opacity cursor-pointer"
          >
            Voir toute la galerie
          </button>
        </div>
      ) : viewMode === 'contact' ? (
        <div
          className={`relative z-10 rounded-2xl border p-4 sm:p-6 space-y-6 transition-all duration-500 ${
            safelightMode
              ? 'bg-[#120303] border-[#ff4d4d]/35 text-[#ffd9d9]'
              : 'bg-[#0b0a0d] border-white/15 text-[#ebe5d8]'
          }`}
        >
          {/* Analog lab contact sheet header */}
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3 font-mono">
            <div className="space-y-0.5">
              <p
                className={`text-xs sm:text-sm font-semibold tracking-wider uppercase ${
                  safelightMode ? 'text-[#ff6b5a]' : 'text-[#e09f3e]'
                }`}
              >
                Chambre Noire · Planche contact 35mm
              </p>
              <p className="text-[11px] text-white/55">
                MATIS 400 · NIKON D5300 · FORMAT 24×36
              </p>
            </div>
            <div className="text-[11px] text-white/60 flex items-center gap-3">
              <span>{filteredPhotos.length} VUE{filteredPhotos.length > 1 ? 'S' : ''}</span>
              <span>{contactStrips.length} BANDE{contactStrips.length > 1 ? 'S' : ''}</span>
            </div>
          </div>

          {/* 35mm film strips */}
          <div className="space-y-6">
            {contactStrips.map((strip) => (
              <div
                key={strip.stripIndex}
                className="rounded-xl bg-[#050406] border border-white/10 overflow-hidden shadow-xl"
              >
                <SprocketRow count={16} />

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 px-3 sm:px-5 py-2">
                  {strip.items.map((photo, localIdx) => {
                    const globalIdx = strip.startIndex + localIdx;
                    const imgFailed = failedImages.has(photo.id);
                    const frameCode = formatFrameCode(globalIdx);

                    return (
                      <div key={photo.id} className="space-y-1.5 group">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-widest">
                          <span className={safelightMode ? 'text-[#ff6b5a]' : 'text-[#e09f3e]'}>
                            {frameCode}
                          </span>
                          <span className="text-white/40 truncate max-w-[110px]">
                            {photo.location || photo.format}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedIndex(globalIdx)}
                          className={`block w-full aspect-[4/3] relative overflow-hidden rounded-[3px] border bg-[#121015] cursor-pointer transition-all focus:outline-none focus-visible:ring-2 ${
                            safelightMode
                              ? 'border-[#ff4d4d]/30 hover:border-[#ff4d4d] focus-visible:ring-[#ff4d4d]'
                              : 'border-white/15 hover:border-[#e09f3e]/80 focus-visible:ring-[#e09f3e]'
                          }`}
                        >
                          {imgFailed ? (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-white/45 p-3">
                              <ImageOff size={20} />
                              <span className="text-[10px] font-mono truncate max-w-full">
                                {photo.title}
                              </span>
                            </div>
                          ) : (
                            <img
                              src={photo.src}
                              alt={photo.title}
                              loading="lazy"
                              decoding="async"
                              onError={() => markImageFailed(photo.id)}
                              className="w-full h-full object-cover transition-all duration-300 group-hover:scale-[1.03]"
                              style={
                                safelightMode
                                  ? { filter: 'grayscale(100%) sepia(100%) hue-rotate(-52deg) saturate(380%) brightness(0.76) contrast(1.22)' }
                                  : undefined
                              }
                            />
                          )}

                          {/* Subtle grease-pencil selection mark on hover */}
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-1.5 rounded-[5px] border-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                              safelightMode
                                ? 'border-[#ff5a47]/80'
                                : 'border-[#ff6b4a]/75'
                            }`}
                            style={{ transform: 'rotate(-0.6deg)' }}
                          />
                        </button>

                        <div className="space-y-0.5 font-mono leading-tight">
                          <p className="text-[11px] text-[#ebe5d8] truncate">
                            {photo.title}
                          </p>
                          <p
                            className={`text-[10px] truncate ${
                              safelightMode ? 'text-[#ff8f80]/75' : 'text-[#e09f3e]/80'
                            }`}
                          >
                            {shortExifLabel(photo.camera)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between px-3 sm:px-5 pt-1 font-mono text-[9px] tracking-[0.22em] uppercase text-white/30">
                  <span>MATIS 400</span>
                  <span>
                    STRIP {String(strip.stripIndex + 1).padStart(2, '0')} · ▷
                  </span>
                </div>
                <SprocketRow count={16} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPhotos.map((photo, index) => {
            const imgFailed = failedImages.has(photo.id);
            const fullIndex = photos.findIndex((p) => p.id === photo.id);

            return (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.025, 0.25) }}
                className="relative group overflow-hidden rounded-xl bg-bgElevated border border-borderSubtle hover:border-accentPink/60 transition-colors aspect-[4/3]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className="block w-full h-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accentPink"
                >
                  {imgFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-inkMuted bg-bgElevated">
                      <ImageOff size={28} />
                      <span className="text-xs font-mono text-center">{photo.title}</span>
                    </div>
                  ) : (
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading="lazy"
                      decoding="async"
                      onError={() => markImageFailed(photo.id)}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      style={
                        safelightMode
                          ? { filter: 'grayscale(100%) sepia(100%) hue-rotate(-52deg) saturate(380%) brightness(0.76) contrast(1.22)' }
                          : undefined
                      }
                    />
                  )}

                  {/* Subtle bottom gradient visible on touch/mobile, hover reveal on desktop */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#110e15]/90 via-[#110e15]/35 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5">
                    <h2 className="font-display text-white font-bold text-base sm:text-lg leading-snug">
                      {photo.title}
                    </h2>
                    <p className="text-[#eb77ba] font-mono text-[11px] uppercase tracking-wider mt-0.5">
                      {photo.format}
                      {photo.location ? ` · ${photo.location}` : ''}
                    </p>
                    {photo.camera && (
                      <p className="text-[#d6d0e0] text-xs mt-1 hidden sm:block truncate">
                        {photo.camera}
                      </p>
                    )}
                    {photo.description && (
                      <p className="text-[#bdb6c8] text-xs mt-1 hidden sm:line-clamp-2">
                        {photo.description}
                      </p>
                    )}
                  </div>
                </button>

                {isAdmin && (
                  <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
                    {!isFiltered && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMovePhoto(photo.id, -1);
                          }}
                          disabled={fullIndex <= 0 || reorderingId !== null}
                          aria-label={`Déplacer ${photo.title} avant`}
                          title="Déplacer avant"
                          className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-[#6be140] hover:text-[#6be140] disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMovePhoto(photo.id, 1);
                          }}
                          disabled={fullIndex >= photos.length - 1 || reorderingId !== null}
                          aria-label={`Déplacer ${photo.title} après`}
                          title="Déplacer après"
                          className="p-2 rounded-lg bg-[#110e15]/85 text-white border border-white/15 hover:border-[#6be140] hover:text-[#6be140] disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </>
                    )}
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
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedIndex(null)}
            onTouchStart={handleLightboxTouchStart}
            onTouchEnd={handleLightboxTouchEnd}
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
          >
            {/* Counter */}
            <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/10 text-white font-mono text-xs">
              {selectedIndex + 1} / {filteredPhotos.length}
            </div>

            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Fermer la photo"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Photo précédente"
                className="absolute left-2 sm:left-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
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
                decoding="async"
                onError={() => markImageFailed(selectedPhoto.id)}
                className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-2xl"
                style={
                  safelightMode
                    ? { filter: 'grayscale(100%) sepia(100%) hue-rotate(-52deg) saturate(380%) brightness(0.84) contrast(1.18)' }
                    : undefined
                }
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

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Photo suivante"
                className="absolute right-2 sm:right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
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
              className="surface-card-solid w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 border border-borderStrong shadow-2xl space-y-5"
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
                      L’espace de gestion est indisponible sur cet aperçu statique.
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
                      placeholder="Mot de passe administrateur"
                      className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                    />
                  </div>

                  {loginError && (
                    <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                      {loginError}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLoginModalOpen(false)}
                      disabled={loginLoading}
                      className="px-4 py-2.5 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="px-4 py-2.5 rounded-xl bg-accentPink text-onAccentPink text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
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

      {/* Create / Edit Photo Modal (Mobile-first multi-upload + EXIF) */}
      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
            onClick={closeEditorModal}
            role="dialog"
            aria-modal="true"
            aria-label={editingPhoto ? 'Modifier la photo' : 'Ajouter des photos'}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card-solid w-full max-w-xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-borderStrong shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink">
                    {editingPhoto ? 'Édition' : isMultiBatch ? `Lot de ${batchItems.length} photos` : 'Import mobile ou PC'}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-inkPrimary mt-0.5">
                    {editingPhoto ? 'Modifier la photo' : 'Ajouter des photos'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeEditorModal}
                  disabled={editorSaving}
                  aria-label="Fermer"
                  className="p-2 rounded-lg text-inkMuted hover:text-inkPrimary cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleEditorSubmit} className="space-y-4">
                {/* File Picker */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono uppercase tracking-wider text-inkSecondary">
                    {editingPhoto ? 'Image (optionnel pour remplacer)' : 'Photos à importer *'}
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    {!isMultiBatch && singlePreviewSrc && (
                      <img
                        src={singlePreviewSrc}
                        alt="Aperçu"
                        className="h-28 w-full sm:w-36 rounded-lg object-cover border border-borderSubtle shrink-0 bg-bgElevated"
                      />
                    )}
                    <label className="flex-1 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-borderStrong bg-bgElevated px-4 py-5 text-center hover:border-accentPink/70 transition-colors cursor-pointer min-h-[112px]">
                      <Upload size={20} className="text-accentPink" />
                      <span className="text-sm font-medium text-inkPrimary">
                        {editingPhoto
                          ? batchItems[0]
                            ? batchItems[0].file.name
                            : 'Choisir une nouvelle image'
                          : batchItems.length > 0
                            ? `${batchItems.length} photo${batchItems.length > 1 ? 's' : ''} sélectionnée${batchItems.length > 1 ? 's' : ''} (changer)`
                            : 'Choisir depuis le téléphone ou l’ordinateur'}
                      </span>
                      <span className="text-[11px] text-inkMuted">
                        {editingPhoto
                          ? 'JPG, PNG, WebP, AVIF, HEIC (20 Mo max)'
                          : 'Une ou plusieurs photos · EXIF détectés automatiquement'}
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.heic,.heif"
                        multiple={!editingPhoto}
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {exifDetected && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-mono text-accentGreen">
                      <Sparkles size={13} />
                      Métadonnées EXIF extraites automatiquement
                    </p>
                  )}
                </div>

                {/* Multi-photo queue */}
                {isMultiBatch ? (
                  <div className="space-y-4">
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {batchItems.map((item) => (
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
                              disabled={editorSaving || item.status === 'done'}
                              onChange={(e) => updateBatchItemTitle(item.key, e.target.value)}
                              aria-label="Titre de la photo"
                              className="w-full rounded-lg bg-bgBase border border-borderSubtle px-2.5 py-1 text-xs font-medium text-inkPrimary focus:outline-none focus:border-accentPink"
                            />
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-inkMuted">
                              <span className="text-accentPink">
                                {batchFormatOverride === 'auto' ? item.format : batchFormatOverride}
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
                                onClick={() => removeBatchItem(item.key)}
                                disabled={editorSaving}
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

                    {/* Shared optional metadata for the batch */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label
                          htmlFor="batch-location"
                          className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                        >
                          Lieu commun (optionnel)
                        </label>
                        <input
                          id="batch-location"
                          type="text"
                          value={batchLocation}
                          disabled={editorSaving}
                          onChange={(e) => setBatchLocation(e.target.value)}
                          placeholder="Ex. La Réunion, Montpellier"
                          className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="batch-format"
                          className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                        >
                          Format
                        </label>
                        <select
                          id="batch-format"
                          value={batchFormatOverride}
                          disabled={editorSaving}
                          onChange={(e) => setBatchFormatOverride(e.target.value)}
                          className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary focus:outline-none focus:border-accentPink"
                        >
                          <option value="auto">Automatique (EXIF)</option>
                          {FORMAT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              Tout forcer en {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="batch-description"
                        className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
                      >
                        Description commune (optionnel)
                      </label>
                      <input
                        id="batch-description"
                        type="text"
                        value={batchDescription}
                        disabled={editorSaving}
                        onChange={(e) => setBatchDescription(e.target.value)}
                        placeholder="Ex. Balade photo en fin de journée"
                        className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-2.5 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
                      />
                    </div>

                    {/* Progress bar */}
                    {editorSaving && uploadProgress.total > 0 && (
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
                  </div>
                ) : (
                  /* Single photo form */
                  <>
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
                  </>
                )}

                {editorError && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                    {editorError}
                  </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeEditorModal}
                    disabled={editorSaving}
                    className="w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={editorSaving}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl bg-accentPink text-onAccentPink text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                  >
                    {editorSaving && <Loader2 size={14} className="animate-spin" />}
                    {editorSaving
                      ? isMultiBatch
                        ? `Upload ${uploadProgress.current} / ${uploadProgress.total}...`
                        : 'Enregistrement...'
                      : editingPhoto
                        ? 'Enregistrer les modifications'
                        : isMultiBatch
                          ? `Publier les ${batchItems.length} photos`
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
              className="surface-card-solid w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 border border-borderStrong shadow-2xl space-y-4"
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
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                  {deleteError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleteLoading}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium text-inkSecondary hover:text-inkPrimary cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleteLoading}
                  className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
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
