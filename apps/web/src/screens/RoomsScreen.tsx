import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { roomsApi } from "../lib/roomsApi";
export default function RoomsScreen() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [name, setName] = useState("");
  const nav = useNavigate();
  const load = () => roomsApi.list().then(setRooms).catch(() => {});
  useEffect(() => { if (!localStorage.getItem("token")) nav("/login"); load(); }, []);
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">Комнаты</h1>
      <div className="flex gap-2 mb-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Название комнаты" className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2" />
        <button onClick={async () => { if (!name) return; await roomsApi.create(name); setName(""); load(); }} className="rounded-xl px-5 py-2 font-semibold text-white bg-gradient-to-r from-[#0E7C66] to-[#0A6552]">Создать</button>
      </div>
      <div className="space-y-2">
        {rooms.map((r) => (
          <button key={r.id} onClick={() => nav(`/rooms/${r.id}`)} className="w-full flex justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10">
            <span>{r.name}</span><span className="opacity-60">{r.role}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
