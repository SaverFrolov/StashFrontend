import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Users, Plus } from "lucide-react";
import { useAuth } from "../state/auth";
import { roomsApi, pickToken } from "../lib/roomsApi";

export function RoomsQuickStart() {
  const token = pickToken(useAuth() as any);
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const { data, refetch } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => roomsApi.list(token),
    enabled: !!token,
    refetchInterval: 15000,
  });
  const rooms: any[] = (data as any[]) ?? [];

  const create = async () => {
    const v = name.trim();
    if (!v || busy) return;
    setBusy(true); setErr("");
    try {
      const r = await roomsApi.create(token, v);
      setName(""); await refetch(); nav(`/rooms/${r.id}`);
    } catch (e: any) { setErr(String(e?.message || e)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-center gap-2 mb-2 text-sm opacity-70">
        <Users size={16} /> Общие комнаты
      </div>
      <div className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && create()}
          placeholder="Название новой комнаты"
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-[#3FB59B]/60" />
        <button onClick={create} disabled={busy || !name.trim()}
          className="rounded-xl px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552] disabled:opacity-40 flex items-center gap-1">
          <Plus size={16} /> Создать
        </button>
      </div>
      {!!rooms.length && (
        <div className="mt-2 flex flex-wrap gap-2">
          {rooms.map((r) => (
            <button key={r.id} onClick={() => nav(`/rooms/${r.id}`)}
              className="rounded-full border border-white/10 px-3 py-1 text-xs opacity-80 hover:opacity-100">
              {r.name}
            </button>
          ))}
        </div>
      )}
      {err && <div className="mt-2 text-xs text-red-400">{err}</div>}
    </div>
  );
}
