async function req(token: string, path: string, opts: RequestInit = {}) {
  const r = await fetch(path, {
    ...opts,
    headers: { ...(opts.headers || {}), Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
  return r.json() as Promise<any>;
}
export const pickToken = (a: any): string => {
  const s = a?.session ?? a;
  if (typeof s === "string") return s;
  const t = s?.token ?? s?.accessToken ?? s?.access_token ?? s?.access ?? a?.token ?? "";
  if (t) return t;
  try {
    const raw = localStorage.getItem("stash-session");
    if (raw) return JSON.parse(raw)?.token ?? "";
  } catch { /* приватный режим */ }
  return "";
};
export type RoomQuery = { q?: string; type?: string; tag?: string };
export const roomsApi = {
  list: (t: string) => req(t, "/rooms/list"),
  create: (t: string, name: string) => req(t, "/rooms", { method: "POST", body: JSON.stringify({ name }) }),
  items: (t: string, id: string, p: RoomQuery = {}) => {
    const qs = new URLSearchParams();
    if (p.q) qs.set("q", p.q);
    if (p.type) qs.set("type", p.type);
    if (p.tag) qs.set("tag", p.tag);
    const s = qs.toString();
    return req(t, `/rooms/${id}/items${s ? "?" + s : ""}`);
  },
  add: (t: string, id: string, body: { kind: string; text?: string; url?: string; tags?: string[] }) =>
    req(t, `/rooms/${id}/items`, { method: "POST", body: JSON.stringify(body) }),
  patch: (t: string, id: string, iid: string, body: { title?: string; comment?: string; tags?: string[] }) =>
    req(t, `/rooms/${id}/items/${iid}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (t: string, id: string, iid: string) => req(t, `/rooms/${id}/items/${iid}`, { method: "DELETE" }),
  tags: (t: string, id: string) => req(t, `/rooms/${id}/tags`),
  upload: (t: string, id: string, body: { name: string; mimeType: string; data: string; tags?: string[] }) =>
    req(t, `/rooms/${id}/files`, { method: "POST", body: JSON.stringify(body) }),
  download: async (t: string, id: string, iid: string, name: string) => {
    const r = await fetch(`/rooms/${id}/items/${iid}/file`, { headers: { Authorization: `Bearer ${t}` } });
    if (!r.ok) throw new Error(await r.text());
    const url = URL.createObjectURL(await r.blob());
    const a = document.createElement("a");
    a.href = url; a.download = name || "file"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  reprocess: (t: string, id: string, iid: string) => req(t, `/rooms/${id}/items/${iid}/reprocess`, { method: "POST" }),
  ask: (t: string, id: string, q: string) => req(t, `/rooms/${id}/ask`, { method: "POST", body: JSON.stringify({ q }) }),
  invite: (t: string, id: string) => req(t, `/rooms/${id}/invite`, { method: "POST" }),
  join: (t: string, invite: string) => req(t, `/join/${invite}`, { method: "POST" }),
};
