import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuthStore } from "../../store/authStore";

// When the server rejects the session (a 401 from any non-/auth request), the auth store signs
// this browser out and sets sessionExpired. Send the person to /login, remembering where they
// were so they come straight back after signing in. /login shows the "session ended" message
// and clears the flag.
export default function SessionExpiredRedirect() {
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const navigate = useNavigate();
  const location = useLocation();
  const onAuthPage = location.pathname === "/login";
  const from = `${location.pathname}${location.search}${location.hash}`;

  useEffect(() => {
    if (!sessionExpired || onAuthPage) return;
    navigate("/login", { replace: true, state: { from } });
  }, [sessionExpired, onAuthPage, from, navigate]);

  return null;
}
