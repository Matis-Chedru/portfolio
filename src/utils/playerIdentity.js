const PSEUDO_KEY = 'portfolio_player_pseudo';
const LEGACY_PSEUDO_KEY = 'iut_guessr_pseudo';
const TOKEN_KEY = 'portfolio_player_token';

export function getSavedPseudo() {
  if (typeof window === 'undefined') return '';
  try {
    return (
      window.localStorage.getItem(PSEUDO_KEY) ||
      window.localStorage.getItem(LEGACY_PSEUDO_KEY) ||
      ''
    );
  } catch {
    return '';
  }
}

export function savePlayerPseudo(pseudo) {
  if (typeof window === 'undefined') return;
  try {
    const clean = String(pseudo || '').trim();
    if (clean) {
      window.localStorage.setItem(PSEUDO_KEY, clean);
      window.localStorage.setItem(LEGACY_PSEUDO_KEY, clean);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getPlayerToken() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerToken(token) {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, String(token));
    }
  } catch {
    // Ignore storage errors
  }
}
