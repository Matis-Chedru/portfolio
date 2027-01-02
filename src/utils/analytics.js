import { getAdminToken } from './adminAuth';

let lastPageView = { path: '', ts: 0 };

function sendHit(payload) {
  if (typeof window === 'undefined') return;
  if (getAdminToken()) return;

  try {
    fetch('/api/analytics/hit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore analytics errors
  }
}

export function trackPageView(pathname) {
  if (!pathname || pathname.startsWith('/admin')) return;
  const now = Date.now();
  if (lastPageView.path === pathname && now - lastPageView.ts < 1500) {
    return;
  }
  lastPageView = { path: pathname, ts: now };
  sendHit({
    eventType: 'pageview',
    path: pathname,
    referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
  });
}

export function trackEvent(eventType, path = '/') {
  if (!eventType || String(path).startsWith('/admin')) return;
  sendHit({
    eventType,
    path,
    referrer: '',
  });
}
