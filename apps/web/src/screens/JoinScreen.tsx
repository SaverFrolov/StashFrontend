import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { roomsApi } from "../lib/roomsApi";
export default function JoinScreen() {
  const { token = "" } = useParams();
  const nav = useNavigate();
  const [msg, setMsg] = useState("Вход в комнату…");
  useEffect(() => {
    roomsApi.join(token).then((r) => nav(`/rooms/${r.room_id}`)).catch(() => setMsg("Приглашение недействительно или истекло. Войдите в аккаунт и откройте ссылку снова."));
  }, [token]);
  return <div className="p-6 max-w-md mx-auto text-center">{msg}</div>;
}
