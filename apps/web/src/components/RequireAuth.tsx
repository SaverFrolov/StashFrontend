import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../state/auth";

const PENDING = "stash.pendingJoin";

export function RequireAuth() {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    if (location.pathname.startsWith("/join/")) {
      try { sessionStorage.setItem(PENDING, location.pathname); } catch { /* приватный режим */ }
    }
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  let pending: string | null = null;
  try { pending = sessionStorage.getItem(PENDING); } catch { pending = null; }
  if (pending) {
    try { sessionStorage.removeItem(PENDING); } catch { /* noop */ }
    if (pending !== location.pathname) return <Navigate to={pending} replace />;
  }

  return <Outlet />;
}
