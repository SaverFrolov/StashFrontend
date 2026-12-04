import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { roomsApi } from "../lib/roomsApi";
export default function RoomScreen() {
  const { id = "" } = useParams();
  const [items, setItems] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const load = () => roomsApi.items(id).then(setItems).catch(() => {});
  useEffect(() => { load(); }, [id]);
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Комната</h1>
        <button onClick={async () => { const r = await roomsApi.invite(id); setLink(location.origin + r.url); }} className="rounded-xl border border-[#3FB59B]/40 px-4 py-2 text-[#3FB59B]">Пригласить</button>
      </div>
      {link && <div className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm break-all">{link}</div>}
      <div className="flex gap-2 mb-4">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Общая заметка" className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2" />
        <button onClick={async () => { if (!text) return; await roomsApi.add(id, text); setText(""); load(); }} className="rounded-xl px-5 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552]">Добавить</button>
      </div>
      <div className="space-y-2">
        {items.map((it) => (
          <div key={it.id} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <div className="font-medium">{it.title}</div>
            {it.original_text && <div className="text-sm opacity-70">{it.original_text}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
