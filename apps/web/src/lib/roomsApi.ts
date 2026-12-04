const KEY = "token";
const tok = () => localStorage.getItem(KEY) || "";
async function req(path: string, opts: RequestInit = {}) {
  const r = await fetch(path, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${tok()}`, "Content-Type": "application/json" } });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
export const roomsApi = {
  list: () => req("/rooms"),
  create: (name: string) => req("/rooms", { method: "POST", body: JSON.stringify({ name }) }),
  items: (id: string) => req(`/rooms/${id}/items`),
  add: (id: string, text: string) => req(`/rooms/${id}/items`, { method: "POST", body: JSON.stringify({ kind: "text", text }) }),
  invite: (id: string) => req(`/rooms/${id}/invite`, { method: "POST" }),
  join: (t: string) => req(`/join/${t}`, { method: "POST" }),
};
