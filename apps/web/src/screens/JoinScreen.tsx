import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "../state/auth";
import { roomsApi, pickToken } from "../lib/roomsApi";

export default function JoinScreen() {
  const { token: invite = "" } = useParams();
  const authCtx = useAuth() as any;
  const auth = pickToken(authCtx);
  const nav = useNavigate();
  const [msg, setMsg] = useState("Вход в комнату…");
  const [failed, setFailed] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (done.current || !auth || !invite) return;
    done.current = true;
    roomsApi.join(auth, invite)
      .then((r) => nav(`/rooms/${r.room_id}`, { replace: true }))
      .catch(() => { setFailed(true); setMsg("Приглашение недействительно или истекло."); });
  }, [auth, invite, nav]);

  return (
    <div className="p-8 max-w-md mx-auto text-center">
      <div className="text-lg font-semibold mb-2">{msg}</div>
      {failed && <Link to="/rooms" className="text-[#3FB59B] underline-offset-2 hover:underline">Перейти к комнатам</Link>}
    </div>
  );
}
