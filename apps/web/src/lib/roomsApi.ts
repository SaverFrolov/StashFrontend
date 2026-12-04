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
  return s?.token ?? s?.accessToken ?? s?.access_token ?? s?.access ?? a?.token ?? a?.accessToken ?? "";
};
export const roomsApi = {
  list: (t: string) => req(t, "/rooms"),
  create: (t: string, name: string) => req(t, "/rooms", { method: "POST", body: JSON.stringify({ name }) }),
  items: (t: string, id: string) => req(t, `/rooms/${id}/items`),
  add: (t: string, id: string, text: string) => req(t, `/rooms/${id}/items`, { method: "POST", body: JSON.stringify({ kind: "text", text }) }),
  invite: (t: string, id: string) => req(t, `/rooms/${id}/invite`, { method: "POST" }),
  join: (t: string, invite: string) => req(t, `/join/${invite}`, { method: "POST" }),
};
