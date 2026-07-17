// Small fetch helper for the FlowTask backend. The base path is derived from
// the app's own location so it works under /toolbox/task-management or at root.
const TOKEN_KEY = 'flowtask_token';

function apiBase(): string {
  // import.meta.env.BASE_URL is the Vite `base` (e.g. "/toolbox/task-management/").
  const b = (import.meta as any).env?.BASE_URL || '/';
  return (b.endsWith('/') ? b.slice(0, -1) : b) + '/api';
}

export const getToken = (): string | null => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
export const setToken = (t: string) => { try { localStorage.setItem(TOKEN_KEY, t); } catch {} };
export const clearToken = () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} };

export async function apiFetch(pathname: string, opts: RequestInit = {}): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(opts.headers as any) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(apiBase() + pathname, { ...opts, headers });
  if (res.status === 204) return null;
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const err: any = new Error((data && data.error) || `HTTP ${res.status}`);
    err.status = res.status; err.data = data;
    throw err;
  }
  return data;
}
