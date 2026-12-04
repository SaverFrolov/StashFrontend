import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../state/auth";
import { roomsApi, pickToken } from "../lib/roomsApi";

export default function RoomsScreen() {
  const authCtx = useAuth() as any;
  const token = pickToken(authCtx);
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const { data, error, refetch } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => roomsApi.list(token),
    enabled: !!token,
    refetchInterval: 10000,
  });
  const rooms: any[] = (data as any[]) ?? [];

  const create = async () => {
    if (!name.trim() || busy) return;
    setBusy(true); setErr("");
    try { const r = await roomsApi.create(token, name.trim()); setName(""); await refetch(); nav(`/rooms/${r.id}`); }
    catch (e: any) { setErr(String(e?.message || e)); }
    finally { setBusy(false); }
  };

  return (
    <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-xl font-semibold mb-1">Комнаты</h1>
        <p className="text-sm opacity-60 mb-4">Общая база для нескольких участников. Данные комнаты изолированы от личного архива.</p>
        <div className="flex gap-2 mb-4">
          <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && create()}
            placeholder="Название комнаты" className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 outline-none focus:border-[#3FB59B]/60" />
          <button onClick={create} disabled={busy || !name.trim()}
            className="rounded-xl px-5 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552] disabled:opacity-40">
            {busy ? "Создаю…" : "Создать"}
          </button>
        </div>
        {(err || error) && (
          <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm">
            {err || String((error as any)?.message || error)}
          </div>
        )}
        <div className="space-y-2 pb-24">
          {rooms.map((r) => (
            <button key={r.id} onClick={() => nav(`/rooms/${r.id}`)}
              className="w-full flex justify-between items-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10 transition">
              <span className="font-medium">{r.name}</span>
              <span className="text-xs opacity-60">{r.role}</span>
            </button>
          ))}
          {!rooms.length && !err && !error && <div className="opacity-50 text-sm">Комнат пока нет — создайте первую.</div>}
        </div>
      </div>
    </div>
  );
}
