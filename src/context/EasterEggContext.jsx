import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'portfolio_secrets_v1';

// eslint-disable-next-line react-refresh/only-export-components
export const SECRET_CATALOG = [
  {
    id: 'gotham',
    title: 'Gotham',
    hint: '5 clics sur mon nom dans la barre du haut.',
  },
  {
    id: 'terminal',
    title: 'Terminal pi-matis',
    hint: 'Une commande Linux risquée dans Ctrl+K.',
  },
  {
    id: 'safelight',
    title: 'Lampe inactinique',
    hint: 'Sur la page Photos, côté 35mm.',
  },
  {
    id: 'overheat',
    title: 'Surchauffe du Pi',
    hint: 'La pastille serveur tout en bas.',
  },
  {
    id: 'rougail',
    title: 'Rougail saucisse',
    hint: '974 dans Ctrl+K.',
  },
  {
    id: 'storm',
    title: 'Houle tempête',
    hint: 'Le Konami Code au clavier.',
  },
  {
    id: 'tiphaine',
    title: 'Clin d’œil binôme',
    hint: 'Le prénom de ma binôme sur le Blackjack dans Ctrl+K.',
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
