import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'portfolio_bg_mode';
const VALID_MODES = ['reunion', 'constellation', 'aperture'];

const BackgroundContext = createContext({
  mode: 'reunion',
  setMode: () => {},
});

function getInitialMode() {
  if (typeof window === 'undefined') return 'reunion';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (VALID_MODES.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'reunion';
}

export function BackgroundProvider({ children }) {
  const [mode, setModeState] = useState(getInitialMode);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors
    }
  }, [mode]);

  const setMode = (nextMode) => {
    if (VALID_MODES.includes(nextMode)) {
      setModeState(nextMode);
    }
  };

  return (
    <BackgroundContext.Provider value={{ mode, setMode }}>
      {children}
    </BackgroundContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBackground() {
  return useContext(BackgroundContext);
}
