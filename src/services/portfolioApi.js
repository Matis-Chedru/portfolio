import { getAuthHeaders } from '../utils/adminAuth';

async function parseJsonSafe(res) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { isJson: false, data: {} };
  }
  const data = await res.json().catch(() => ({}));
  return { isJson: true, data };
}

function buildResult(res, data, isJson, fallbackError) {
  return {
    ok: res.ok && isJson,
    status: res.status,
    unauthorized: res.status === 401,
    data,
    error: res.ok && isJson ? '' : data?.error || fallbackError,
  };
}

export async function fetchPhotos() {
  const res = await fetch('/api/photos', { headers: { Accept: 'application/json' } });
  const { isJson, data } = await parseJsonSafe(res);
  if (!res.ok || !isJson || !Array.isArray(data.photos)) {
    return { ok: false, status: res.status, unauthorized: false, data: {}, error: 'API indisponible' };
  }
  return { ok: true, status: res.status, unauthorized: false, data, error: '' };
}

export async function createPhoto(formData) {
  const res = await fetch('/api/photos', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData,
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Échec de l’envoi');
}

export async function updatePhoto(id, formData) {
  const res = await fetch(`/api/photos/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: formData,
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Enregistrement impossible.');
}

export async function deletePhoto(id) {
  const res = await fetch(`/api/photos/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Suppression impossible.');
}

export async function reorderPhotos(ids) {
  const res = await fetch('/api/photos/reorder', {
    method: 'PATCH',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Impossible de réorganiser la galerie.');
}

export async function loginAdmin(password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ password }),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Connexion refusée.');
}

export async function checkAdminSession() {
  const res = await fetch('/api/auth/me', {
    headers: { ...getAuthHeaders(), Accept: 'application/json' },
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Session invalide.');
}

export async function fetchMessages() {
  const res = await fetch('/api/messages', {
    headers: { ...getAuthHeaders(), Accept: 'application/json' },
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Impossible de charger les messages.');
}

export async function updateMessageStatus(id, status) {
  const res = await fetch(`/api/messages/${id}`, {
    method: 'PATCH',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Mise à jour impossible.');
}

export async function deleteMessage(id) {
  const res = await fetch(`/api/messages/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Suppression impossible.');
}

export async function fetchSystemStatus() {
  const res = await fetch('/api/status', {
    headers: { ...getAuthHeaders(), Accept: 'application/json' },
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Serveur API injoignable pour le moment.');
}

export async function downloadDatabaseBackup() {
  const res = await fetch('/api/admin/backup', {
    headers: getAuthHeaders(),
  });
  if (res.status === 401) {
    return { ok: false, status: 401, unauthorized: true, blob: null, filename: '', error: '' };
  }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      unauthorized: false,
      blob: null,
      filename: '',
      error: 'Impossible de télécharger la sauvegarde SQLite.',
    };
  }
  const blob = await res.blob();
  const disposition = res.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const today = new Date().toISOString().slice(0, 10);
  const filename = match ? match[1] : `portfolio-backup-${today}.sqlite`;
  return { ok: true, status: res.status, unauthorized: false, blob, filename, error: '' };
}

export async function fetchAnalyticsSummary(days = 30) {
  const res = await fetch(`/api/analytics/summary?days=${encodeURIComponent(days)}`, {
    headers: { ...getAuthHeaders(), Accept: 'application/json' },
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Impossible de charger les statistiques.');
}

export async function fetchLeaderboard(game) {
  const res = await fetch(`/api/leaderboard/${encodeURIComponent(game)}`, {
    headers: { Accept: 'application/json' },
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Impossible de charger le classement.');
}

export async function submitLeaderboardScore(game, payload) {
  const res = await fetch(`/api/leaderboard/${encodeURIComponent(game)}/score`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Impossible d’enregistrer le score.');
}

export async function fetchAdminLeaderboard() {
  const res = await fetch('/api/admin/leaderboard', {
    headers: { ...getAuthHeaders(), Accept: 'application/json' },
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Impossible de charger les joueurs.');
}

export async function deleteAdminLeaderboardPlayer(id) {
  const res = await fetch(`/api/admin/leaderboard/players/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const { isJson, data } = await parseJsonSafe(res);
  return buildResult(res, data, isJson, 'Suppression impossible.');
}
