import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../state/auth";
import { roomsApi, pickToken } from "../lib/roomsApi";

const TYPES = [
  { v: "", label: "Все" },
  { v: "text", label: "Заметки" },
  { v: "link", label: "Ссылки" },
  { v: "pdf", label: "PDF" },
  { v: "docx", label: "Word" },
];

export default function RoomScreen() {
  const { id = "" } = useParams();
  const token = pickToken(useAuth() as any);
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [tag, setTag] = useState("");
  const [text, setText] = useState("");
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState<any | null>(null);
  const [eTitle, setETitle] = useState("");
  const [eComment, setEComment] = useState("");
  const [eTags, setETags] = useState("");

  const itemsQ = useQuery({
    queryKey: ["room-items", id, q, type, tag],
    queryFn: () => roomsApi.items(token, id, { q, type, tag }),
    enabled: !!token && !!id,
    refetchInterval: 5000,
  });
  const tagsQ = useQuery({
    queryKey: ["room-tags", id],
    queryFn: () => roomsApi.tags(token, id),
    enabled: !!token && !!id,
    refetchInterval: 15000,
  });
  const items: any[] = (itemsQ.data as any[]) ?? [];
  const tagList: any[] = (tagsQ.data as any[]) ?? [];

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["room-items", id] });
    qc.invalidateQueries({ queryKey: ["room-tags", id] });
  };
  const parseTags = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

  const add = async () => {
    const v = text.trim();
    if (!v || busy) return;
    setBusy(true); setErr("");
    try {
      const isLink = /^https?:\/\//i.test(v);
      await roomsApi.add(token, id, isLink ? { kind: "link", url: v, tags: parseTags(tags) } : { kind: "text", text: v, tags: parseTags(tags) });
      setText(""); setTags(""); refresh();
    } catch (e: any) { setErr(String(e?.message || e)); }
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

  const openItem = (it: any) => {
    setOpen(it); setETitle(it.title || ""); setEComment(it.user_comment || ""); setETags((it.ai_tags || []).join(", "));
  };
  const save = async () => {
    if (!open) return;
    setErr("");
    try { await roomsApi.patch(token, id, open.id, { title: eTitle, comment: eComment, tags: parseTags(eTags) }); setOpen(null); refresh(); }
    catch (e: any) { setErr(String(e?.message || e)); }
  };
  const del = async () => {
    if (!open) return;
    setErr("");
    try { await roomsApi.remove(token, id, open.id); setOpen(null); refresh(); }
    catch (e: any) { setErr(String(e?.message || e)); }
  };

  return (
    <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <Link to="/rooms" className="text-xs opacity-60 hover:opacity-100">← Комнаты</Link>
            <h1 className="text-xl font-semibold">Общая комната</h1>
          </div>
          <button onClick={invite} className="rounded-xl border border-[#3FB59B]/40 px-4 py-2 text-[#3FB59B] hover:bg-[#3FB59B]/10">Пригласить</button>
        </div>

        {link && (
          <div className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm break-all">
            <div className="opacity-60 mb-1">{copied ? "Ссылка скопирована — отправьте участнику" : "Ссылка-приглашение (7 дней)"}</div>
            {link}
          </div>
        )}

        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по комнате"
          className="w-full mb-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2 outline-none focus:border-[#3FB59B]/60" />

        <div className="flex flex-wrap gap-2 mb-3">
          {TYPES.map((t) => (
            <button key={t.v} onClick={() => setType(t.v)}
              className={`rounded-full px-3 py-1 text-xs border ${type === t.v ? "border-[#3FB59B] text-[#3FB59B]" : "border-white/10 opacity-70 hover:opacity-100"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {!!tagList.length && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tag && <button onClick={() => setTag("")} className="rounded-full px-3 py-1 text-xs border border-white/10 opacity-70">сбросить тег</button>}
            {tagList.map((t) => (
              <button key={t.tag} onClick={() => setTag(t.tag === tag ? "" : t.tag)}
                className={`rounded-full px-3 py-1 text-xs border ${tag === t.tag ? "border-[#3FB59B] text-[#3FB59B]" : "border-white/10 opacity-70 hover:opacity-100"}`}>
                #{t.tag} <span className="opacity-50">{t.n}</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2 mb-2">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="Заметка или ссылка" className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2 outline-none focus:border-[#3FB59B]/60" />
          <button onClick={add} disabled={busy || !text.trim()}
            className="rounded-xl px-5 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552] disabled:opacity-40">Добавить</button>
        </div>
        <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Теги через запятую"
          className="w-full mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm outline-none focus:border-[#3FB59B]/60" />

        {(err || itemsQ.error) && (
          <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm">{err || String((itemsQ.error as any)?.message)}</div>
        )}

        <div className="space-y-2 pb-24">
          {items.map((it) => (
            <button key={it.id} onClick={() => openItem(it)}
              className="w-full text-left rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10 transition">
              <div className="font-medium">{it.title || "(без заголовка)"}</div>
              {it.original_text && <div className="text-sm opacity-70 line-clamp-2 whitespace-pre-wrap">{it.original_text}</div>}
              {!!(it.ai_tags || []).length && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {it.ai_tags.map((t: string) => <span key={t} className="text-[10px] rounded-full border border-white/10 px-2 py-0.5 opacity-70">#{t}</span>)}
                </div>
              )}
            </button>
          ))}
          {!items.length && <div className="opacity-50 text-sm">Ничего не найдено.</div>}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4" onClick={() => setOpen(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0f1512] p-5 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs opacity-50 mb-2">{open.type}</div>
            <input value={eTitle} onChange={(e) => setETitle(e.target.value)} className="w-full mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-medium" />
            {open.original_text && <div className="mb-3 text-sm opacity-80 whitespace-pre-wrap">{open.original_text}</div>}
            {open.source?.url && <a href={open.source.url} target="_blank" rel="noreferrer" className="block mb-3 text-sm text-[#3FB59B] break-all">{open.source.url}</a>}
            <textarea value={eComment} onChange={(e) => setEComment(e.target.value)} placeholder="Комментарий"
              className="w-full mb-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm min-h-[80px]" />
            <input value={eTags} onChange={(e) => setETags(e.target.value)} placeholder="Теги через запятую"
              className="w-full mb-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button onClick={save} className="flex-1 rounded-xl px-4 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552]">Сохранить</button>
              <button onClick={del} className="rounded-xl border border-red-500/40 px-4 py-2 text-red-400">Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
