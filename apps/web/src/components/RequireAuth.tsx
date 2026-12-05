import { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../state/auth";

const PENDING = "stash.pendingJoin";

export function RequireAuth() {
  const { session } = useAuth();
  const location = useLocation();
  const pending = useRef<string>("");

  if (pending.current === "") {
    try { pending.current = sessionStorage.getItem(PENDING) || ""; } catch { pending.current = ""; }
  }

  useEffect(() => {
    if (!session && location.pathname.startsWith("/join/")) {
      try { sessionStorage.setItem(PENDING, location.pathname); } catch { /* приватный режим */ }
    }
    if (session && pending.current) {
      try { sessionStorage.removeItem(PENDING); } catch { /* noop */ }
    }
  }, [session, location.pathname]);

  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;

  if (pending.current && pending.current !== location.pathname) {
    return <Navigate to={pending.current} replace />;
  }
  return <Outlet />;
}
