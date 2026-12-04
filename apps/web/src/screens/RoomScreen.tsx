import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../state/auth";
import { roomsApi, pickToken } from "../lib/roomsApi";

export default function RoomScreen() {
  const { id = "" } = useParams();
  const authCtx = useAuth() as any;
  const token = pickToken(authCtx);
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ["room-items", id],
    queryFn: () => roomsApi.items(token, id),
    enabled: !!token && !!id,
    refetchInterval: 4000,
  });
  const items: any[] = (data as any[]) ?? [];

  const add = async () => {
    if (!text.trim() || busy) return;
    setBusy(true); setErr("");
    try { await roomsApi.add(token, id, text.trim()); setText(""); await refetch(); }
    catch (e: any) { setErr(String(e?.message || e)); }
    finally { setBusy(false); }
  };

  const invite = async () => {
    setErr("");
    try {
      const r = await roomsApi.invite(token, id);
      const url = location.origin + r.url;
      setLink(url); setCopied(false);
      try { await navigator.clipboard.writeText(url); setCopied(true); } catch { /* ручной копипаст */ }
    } catch (e: any) { setErr(String(e?.message || e)); }
  };

  return (
    <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <Link to="/rooms" className="text-xs opacity-60 hover:opacity-100">← Комнаты</Link>
            <h1 className="text-xl font-semibold">Общая комната</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs opacity-40">{isFetching ? "обновление…" : "автообновление"}</span>
            <button onClick={invite} className="rounded-xl border border-[#3FB59B]/40 px-4 py-2 text-[#3FB59B] hover:bg-[#3FB59B]/10">Пригласить</button>
          </div>
        </div>

        {link && (
          <div className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm break-all">
            <div className="opacity-60 mb-1">{copied ? "Ссылка скопирована — отправьте участнику" : "Ссылка-приглашение (7 дней)"}</div>
            {link}
          </div>
        )}

        <div className="flex gap-2 mb-4">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="Общая заметка" className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 outline-none focus:border-[#3FB59B]/60" />
          <button onClick={add} disabled={busy || !text.trim()}
            className="rounded-xl px-5 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552] disabled:opacity-40">
            {busy ? "…" : "Добавить"}
          </button>
        </div>

        {(err || error) && (
          <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm">
            {err || String((error as any)?.message || error)}
          </div>
        )}

        <div className="space-y-2 pb-24">
          {items.map((it) => (
            <div key={it.id} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="font-medium">{it.title || "(без заголовка)"}</div>
              {it.original_text && <div className="text-sm opacity-70 whitespace-pre-wrap">{it.original_text}</div>}
            </div>
          ))}
          {!items.length && !err && !error && <div className="opacity-50 text-sm">Пока пусто — добавьте первую общую заметку.</div>}
        </div>
      </div>
    </div>
  );
}
