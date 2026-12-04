import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../state/auth";
import { roomsApi, pickToken } from "../lib/roomsApi";
import { RoomComposer } from "../components/RoomComposer";

export default function RoomScreen() {
  const { id = "" } = useParams();
  const token = pickToken(useAuth() as any);
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [askQ, setAskQ] = useState("");
  const [askA, setAskA] = useState<any>(null);
  const [askBusy, setAskBusy] = useState(false);
  const [err, setErr] = useState("");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState<any | null>(null);
  const [eTitle, setETitle] = useState("");
  const [eComment, setEComment] = useState("");
  const [eTags, setETags] = useState("");

  const itemsQ = useQuery({
    queryKey: ["room-items", id, q],
    queryFn: () => roomsApi.items(token, id, { q }),
    enabled: !!token && !!id,
    refetchInterval: 5000,
  });
  const items: any[] = (itemsQ.data as any[]) ?? [];

  const refresh = () => qc.invalidateQueries({ queryKey: ["room-items", id] });
  const parseTags = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

  const invite = async () => {
    setErr("");
    try {
      const r = await roomsApi.invite(token, id);
      const url = location.origin + r.url;
      setLink(url); setCopied(false);
      try { await navigator.clipboard.writeText(url); setCopied(true); } catch { /* ручной копипаст */ }
    } catch (e: any) { setErr(String(e?.message || e)); }
  };

  const openItem = (it: any) => {
    setOpen(it);
    setETitle(it.title || "");
    setEComment(it.user_comment || "");
    setETags((it.ai_tags || []).join(", "));
  };

  const save = async () => {
    if (!open) return;
    setErr("");
    try {
      await roomsApi.patch(token, id, open.id, { title: eTitle, comment: eComment, tags: parseTags(eTags) });
      setOpen(null); refresh();
    } catch (e: any) { setErr(String(e?.message || e)); }
  };

  const del = async () => {
    if (!open) return;
    setErr("");
    try { await roomsApi.remove(token, id, open.id); setOpen(null); refresh(); }
    catch (e: any) { setErr(String(e?.message || e)); }
  };

  const runAI = async () => {
    if (!open) return;
    setErr("");
    try { await roomsApi.reprocess(token, id, open.id); setOpen(null); refresh(); }
    catch (e: any) { setErr(String(e?.message || e)); }
  };

  const askRoom = async () => {
    const v = askQ.trim();
    if (!v || askBusy) return;
    setAskBusy(true); setErr("");
    try { setAskA(await roomsApi.ask(token, id, v)); }
    catch (e: any) { setErr(String(e?.message || e)); }
    finally { setAskBusy(false); }
  };

  return (
    <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <Link to="/rooms" className="text-xs opacity-60 hover:opacity-100">← Комнаты</Link>
            <h1 className="text-xl font-semibold">Общая комната</h1>
          </div>
          <button onClick={invite} className="rounded-xl border border-[#3FB59B]/40 px-4 py-2 text-[#3FB59B] hover:bg-[#3FB59B]/10">
            Пригласить
          </button>
        </div>

        {link && (
          <div className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm break-all">
            <div className="opacity-60 mb-1">{copied ? "Ссылка скопирована — отправьте участнику" : "Ссылка-приглашение (7 дней)"}</div>
            {link}
          </div>
        )}

        <RoomComposer token={token} roomId={id} onAdded={refresh} onError={setErr} />

        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по комнате"
          className="w-full mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 outline-none focus:border-[#3FB59B]/60" />

        <div className="mb-4 rounded-xl border border-[#3FB59B]/25 bg-[#3FB59B]/5 p-3">
          <div className="flex gap-2">
            <input value={askQ} onChange={(e) => setAskQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && askRoom()}
              placeholder="Спросить по содержимому комнаты"
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-[#3FB59B]/60" />
            <button onClick={askRoom} disabled={askBusy || !askQ.trim()}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552] disabled:opacity-40">
              {askBusy ? "…" : "Спросить"}
            </button>
          </div>
          {askA?.answer && <div className="mt-3 text-sm whitespace-pre-wrap opacity-90">{askA.answer}</div>}
          {!!askA?.sources?.length && (
            <div className="mt-2 flex flex-wrap gap-2">
              {askA.sources.map((sr: any, i: number) => (
                <span key={i} className="text-[11px] rounded-full border border-white/10 px-2 py-0.5 opacity-70">
                  {sr.title || sr.item_id || "источник"}
                </span>
              ))}
            </div>
          )}
        </div>

        {(err || itemsQ.error) && (
          <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm">
            {err || String((itemsQ.error as any)?.message)}
          </div>
        )}

        <div className="space-y-2 pb-24">
          {items.map((it) => (
            <button key={it.id} onClick={() => openItem(it)}
              className="w-full text-left rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10 transition">
              <div className="font-medium">{it.title || "(без заголовка)"}</div>
              {it.ai_annotation && <div className="text-sm opacity-70 line-clamp-2">{it.ai_annotation}</div>}
              {!it.ai_annotation && it.original_text && (
                <div className="text-sm opacity-70 line-clamp-2 whitespace-pre-wrap">{it.original_text}</div>
              )}
              {!!(it.ai_tags || []).length && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {it.ai_tags.map((t: string) => (
                    <span key={t} className="text-[10px] rounded-full border border-white/10 px-2 py-0.5 opacity-70">#{t}</span>
                  ))}
                </div>
              )}
              {it.file_name && (
                <span onClick={async (e) => {
                  e.stopPropagation();
                  try { await roomsApi.download(token, id, it.id, it.file_name); }
                  catch (x: any) { setErr(String(x?.message || x)); }
                }} className="inline-block mt-1 text-xs text-[#3FB59B] underline-offset-2 hover:underline">
                  ⬇ {it.file_name}
                </span>
              )}
            </button>
          ))}
          {!items.length && <div className="opacity-50 text-sm">Пока пусто.</div>}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4" onClick={() => setOpen(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0f1512] p-5 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs opacity-50 mb-2">{open.type}</div>
            <input value={eTitle} onChange={(e) => setETitle(e.target.value)}
              className="w-full mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-medium" />
            {open.ai_annotation && (
              <div className="mb-3 rounded-xl border border-[#3FB59B]/20 bg-[#3FB59B]/5 px-3 py-2 text-sm whitespace-pre-wrap">{open.ai_annotation}</div>
            )}
            {open.original_text && <div className="mb-3 text-sm opacity-80 whitespace-pre-wrap">{open.original_text}</div>}
            {open.source?.url && (
              <a href={open.source.url} target="_blank" rel="noreferrer" className="block mb-3 text-sm text-[#3FB59B] break-all">{open.source.url}</a>
            )}
            <textarea value={eComment} onChange={(e) => setEComment(e.target.value)} placeholder="Комментарий"
              className="w-full mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm min-h-[80px]" />
            <input value={eTags} onChange={(e) => setETags(e.target.value)} placeholder="Теги через запятую"
              className="w-full mb-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm" />
            <div className="flex flex-wrap gap-2">
              <button onClick={save} className="flex-1 min-w-[120px] rounded-xl px-4 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552]">Сохранить</button>
              <button onClick={runAI} className="rounded-xl border border-white/15 px-4 py-2 opacity-80 hover:opacity-100">ИИ</button>
              <button onClick={del} className="rounded-xl border border-red-500/40 px-4 py-2 text-red-400">Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
