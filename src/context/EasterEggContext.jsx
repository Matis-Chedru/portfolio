import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'portfolio_secrets_v1';

// eslint-disable-next-line react-refresh/only-export-components
export const SECRET_CATALOG = [
  {
    id: 'gotham',
    title: 'Protocole Gotham',
    description: 'Thème sombre jaune et bleu nuit avec Bat-Signal dans le ciel.',
    hint: 'Essayez de cliquer 5 fois sur "Matis Chedru" dans la barre du haut.',
  },
  {
    id: 'terminal',
    title: 'Enquête sur pi-matis',
    description: 'Mini-terminal interactif et petite enquête cachée dans le faux shell.',
    hint: 'Ouvrez Ctrl+K et tapez une commande Linux un peu dangereuse.',
  },
  {
    id: 'safelight',
    title: 'Lampe inactinique 35mm',
    description: 'Ambiance chambre noire rouge sur la galerie photo.',
    hint: 'Sur la page Photos, tapez un mot de pellicule argentique ou double-cliquez le surtitre.',
  },
  {
    id: 'overheat',
    title: 'Surchauffe du Raspberry Pi',
    description: 'Vous avez fait grimper le CPU du Pi beaucoup trop haut (pour de faux).',
    hint: 'La pastille de statut du Pi en bas de page résiste mal au spam de clics.',
  },
  {
    id: 'rougail',
    title: 'Recette du rougail saucisse',
    description: 'Ma vraie recette réunionnaise avec saucisses fumées créoles, curcuma et thym.',
    hint: 'Cherchez un plat ou un code postal de La Réunion dans Ctrl+K.',
  },
  {
    id: 'storm',
    title: 'Houle tempête',
    description: 'La vague 3D en arrière-plan passe en mode grosse houle.',
    hint: 'Le code classique des vieilles manettes (haut, haut, bas, bas...).',
  },
  {
    id: 'tiphaine',
    title: 'Private joke Tiphaine',
    description: 'Un clin d’œil bien caché dans la recherche.',
    hint: 'Tapez le prénom de ma binôme de Java dans Ctrl+K.',
  },
];

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const DEFAULT_CONTEXT = {
  unlocked: [],
  unlockedCount: 0,
  totalSecrets: SECRET_CATALOG.length,
  unlockEgg: () => {},
  terminalOpen: false,
  terminalInitialCmd: '',
  openTerminal: () => {},
  closeTerminal: () => {},
  rougailOpen: false,
  openRougail: () => {},
  closeRougail: () => {},
  secretsModalOpen: false,
  openSecretsModal: () => {},
  closeSecretsModal: () => {},
  stormMode: false,
  toggleStormMode: () => {},
  setStormMode: () => {},
  toast: null,
  dismissToast: () => {},
};

const EasterEggContext = createContext(DEFAULT_CONTEXT);

function loadUnlocked() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(SECRET_CATALOG.map((s) => s.id));
    return Array.from(new Set(parsed.filter((id) => validIds.has(id))));
  } catch {
    return [];
  }
}

export function EasterEggProvider({ children }) {
  const [unlocked, setUnlocked] = useState(loadUnlocked);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalInitialCmd, setTerminalInitialCmd] = useState('');
  const [rougailOpen, setRougailOpen] = useState(false);
  const [secretsModalOpen, setSecretsModalOpen] = useState(false);
  const [stormMode, setStormMode] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const konamiIndexRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked));
    } catch {
      // Ignore storage access errors
    }
  }, [unlocked]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const unlockEgg = useCallback((id) => {
    const meta = SECRET_CATALOG.find((s) => s.id === id);
    if (!meta) return;

    setUnlocked((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      setToast({
        id: meta.id,
        title: meta.title,
        count: next.length,
        total: SECRET_CATALOG.length,
      });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 4500);
      return next;
    });
  }, []);

  const openTerminal = useCallback(
    (initialCmd = '') => {
      setTerminalInitialCmd(initialCmd);
      setTerminalOpen(true);
      unlockEgg('terminal');
    },
    [unlockEgg]
  );

  const closeTerminal = useCallback(() => {
    setTerminalOpen(false);
  }, []);

  const openRougail = useCallback(() => {
    setRougailOpen(true);
    unlockEgg('rougail');
  }, [unlockEgg]);

  const closeRougail = useCallback(() => {
    setRougailOpen(false);
  }, []);

  const openSecretsModal = useCallback(() => {
    setSecretsModalOpen(true);
  }, []);

  const closeSecretsModal = useCallback(() => {
    setSecretsModalOpen(false);
  }, []);

  const toggleStormMode = useCallback(() => {
    setStormMode((prev) => {
      const next = !prev;
      if (next) unlockEgg('storm');
      return next;
    });
  }, [unlockEgg]);

  // Global Konami Code listener
  useEffect(() => {
    const onKeyDown = (e) => {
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

      const key = String(e.key || '').toLowerCase();
      const expected = KONAMI_SEQUENCE[konamiIndexRef.current];

      if (key === expected) {
        konamiIndexRef.current += 1;
        if (konamiIndexRef.current === KONAMI_SEQUENCE.length) {
          konamiIndexRef.current = 0;
          setStormMode((prev) => {
            const next = !prev;
            unlockEgg('storm');
            return next;
          });
        }
      } else {
        konamiIndexRef.current = key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlockEgg]);

  const value = useMemo(
    () => ({
      unlocked,
      unlockedCount: unlocked.length,
      totalSecrets: SECRET_CATALOG.length,
      unlockEgg,
      terminalOpen,
      terminalInitialCmd,
      openTerminal,
      closeTerminal,
      rougailOpen,
      openRougail,
      closeRougail,
      secretsModalOpen,
      openSecretsModal,
      closeSecretsModal,
      stormMode,
      toggleStormMode,
      setStormMode,
      toast,
      dismissToast,
    }),
    [
      unlocked,
      unlockEgg,
      terminalOpen,
      terminalInitialCmd,
      openTerminal,
      closeTerminal,
      rougailOpen,
      openRougail,
      closeRougail,
      secretsModalOpen,
      openSecretsModal,
      closeSecretsModal,
      stormMode,
      toggleStormMode,
      toast,
      dismissToast,
    ]
  );

  return <EasterEggContext.Provider value={value}>{children}</EasterEggContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEasterEggs() {
  return useContext(EasterEggContext);
}
