import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { setUserSession, resetSession } from "@/lib/session";

const AuthCtx = createContext({ user: null, loading: true, signOut: () => {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
      // make sure local session is keyed to the user so subsequent data calls hit user's scope
      setUserSession(data.user_id);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // CRITICAL: If returning from OAuth callback, skip the /me check.
    // AuthCallback will exchange the session_id and establish the session first.
    if (typeof window !== "undefined" && window.location.hash?.includes("session_id=")) {
      setLoading(false);
      return;
    }
    checkAuth();
  }, [checkAuth]);

  const signOut = async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    setUser(null);
    resetSession();
    if (typeof window !== "undefined") window.location.href = "/";
  };

  return (
    <AuthCtx.Provider value={{ user, loading, signOut, refresh: checkAuth, setUser }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  return useContext(AuthCtx);
}

/**
 * Kick off the Emergent-managed Google auth flow.
 * REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
 */
export function startGoogleLogin(returnPath = "/") {
  if (typeof window === "undefined") return;
  // Persist where the user wanted to land so we can return them after the round-trip
  try {
    window.sessionStorage.setItem("compass_post_login_path", returnPath);
  } catch { /* ignore */ }
  const redirectUrl = window.location.origin + "/";
  window.location.href =
    `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
}
