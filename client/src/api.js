const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const rawBody = response.status === 204 ? '' : await response.text();
  let body = null;
  try { body = rawBody ? JSON.parse(rawBody) : null; } catch { body = null; }
  if (!response.ok) throw Object.assign(new Error(body?.error || `Request failed (HTTP ${response.status}).`), { status: response.status, body });
  return body;
}
export const api = { config: () => request('/api/config'), estimate: data => request('/api/estimate', { method: 'POST', body: JSON.stringify(data) }), login: data => request('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }), logout: () => request('/api/auth/logout', { method: 'POST' }), adminConfig: () => request('/api/admin/config'), saveConfig: data => request('/api/admin/config', { method: 'PUT', body: JSON.stringify(data) }), leads: () => request('/api/admin/leads'), leadsCsv: () => `${apiBaseUrl}/api/admin/leads.csv` };
