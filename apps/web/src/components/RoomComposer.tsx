import { useRef, useState } from "react";
import { Paperclip, Mic, Square, Plus } from "lucide-react";
import { roomsApi } from "../lib/roomsApi";

const toDataUrl = (b: Blob) => new Promise<string>((res, rej) => {
  const fr = new FileReader();
  fr.onload = () => res(String(fr.result));
  fr.onerror = () => rej(fr.error);
  fr.readAsDataURL(b);
});

export function RoomComposer({ token, roomId, onAdded, onError }:
  { token: string; roomId: string; onAdded: () => void; onError: (m: string) => void }) {
  const [text, setText] = useState("");
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const mr = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const parseTags = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

  const add = async () => {
    const v = text.trim();
    if (!v || busy) return;
    setBusy(true);
    try {
      const isLink = /^https?:\/\//i.test(v);
      await roomsApi.add(token, roomId, isLink
        ? { kind: "link", url: v, tags: parseTags(tags) }
        : { kind: "text", text: v, tags: parseTags(tags) });
      setText(""); setTags(""); onAdded();
    } catch (e: any) { onError(String(e?.message || e)); }
    finally { setBusy(false); }
  };

  const pickFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        await roomsApi.upload(token, roomId, {
          name: f.name, mimeType: f.type || "application/octet-stream",
          data: await toDataUrl(f), tags: parseTags(tags),
        });
      }
      setTags(""); onAdded();
    } catch (e: any) { onError(String(e?.message || e)); }
    finally { setBusy(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const toggleRec = async () => {
    if (rec) { mr.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRec(false); setBusy(true);
        try {
          const blob = new Blob(chunks.current, { type: r.mimeType || "audio/webm" });
          await roomsApi.upload(token, roomId, {
            name: `voice-${Date.now()}.webm`, mimeType: blob.type,
            data: await toDataUrl(blob), tags: parseTags(tags),
          });
          onAdded();
        } catch (e: any) { onError(String(e?.message || e)); }
        finally { setBusy(false); }
      };
      mr.current = r; r.start(); setRec(true);
    } catch { onError("Нет доступа к микрофону"); }
  };

  return (
    <div className="mb-4 space-y-2">
      {/* Поле ввода заметки */}
      <input value={text} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); add(); } }}
        placeholder="Заметка или ссылка"
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-[#3FB59B]/60" />
      
      {/* Поле тегов */}
      <input value={tags} onChange={(e) => setTags(e.target.value)}
        placeholder="Теги через запятую (необязательно)"
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm outline-none focus:border-[#3FB59B]/60" />
      
      {/* Кнопки действий — адаптивный ряд */}
      <div className="flex gap-2 flex-wrap">
        {/* Кнопка добавить — главная */}
        <button onClick={add} disabled={busy || !text.trim()}
          className="flex-1 min-w-[120px] rounded-xl px-5 py-3 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552] disabled:opacity-40 flex items-center justify-center gap-2">
          <Plus size={18} />
          {busy ? "Добавляю…" : "Добавить"}
        </button>
        
        {/* Скрепка */}
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => pickFiles(e.target.files)} />
        <button onClick={() => fileRef.current?.click()} disabled={busy}
          title="Прикрепить файл"
          className="rounded-xl border border-white/10 px-4 py-3 opacity-80 hover:opacity-100 disabled:opacity-40">
          <Paperclip size={18} />
        </button>
        
        {/* Микрофон */}
        <button onClick={toggleRec} disabled={busy}
          title={rec ? "Остановить запись" : "Записать голосовое"}
          className={`rounded-xl border px-4 py-3 ${rec ? "border-red-500 text-red-400" : "border-white/10 opacity-80 hover:opacity-100"} disabled:opacity-40`}>
          {rec ? <Square size={18} /> : <Mic size={18} />}
        </button>
      </div>
    </div>
  );
}
