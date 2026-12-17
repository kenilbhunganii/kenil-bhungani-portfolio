export async function api<T = unknown>(path: string, method = "GET", data?: unknown): Promise<T> {
  const r = await fetch(`/api/${path}`, { method, headers: data !== undefined ? { "Content-Type": "application/json" } : {}, body: data !== undefined ? JSON.stringify(data) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j as T;
}
