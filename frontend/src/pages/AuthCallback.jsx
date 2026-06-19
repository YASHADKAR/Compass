import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { getAnonSessionForMigration, setUserSession } from "@/lib/session";
import { useAuth } from "@/lib/auth";

/**
 * One-time handler for the URL fragment `#session_id=...` that Emergent-managed
 * Google auth sends us back with. Runs synchronously on mount via a ref guard
 * to be StrictMode-safe.
 *
 * REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
 */
export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const hasProcessed = useRef(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = window.location.hash || "";
    const m = hash.match(/session_id=([^&]+)/);
    if (!m) {
      navigate("/", { replace: true });
      return;
    }
    const session_id = decodeURIComponent(m[1]);
    const anon_session_id = getAnonSessionForMigration();

    (async () => {
      try {
        const { data } = await api.post("/auth/session", { session_id, anon_session_id });
        // Drop the fragment so a refresh doesn't re-process
        if (typeof window !== "undefined") {
          window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
        }
        setUserSession(data.user.user_id);
        setUser(data.user);
        const back = window.sessionStorage.getItem("compass_post_login_path") || "/";
        window.sessionStorage.removeItem("compass_post_login_path");
        // small ✨ for the welcome-back greeting
        window.sessionStorage.setItem("compass_just_signed_in", "1");
        navigate(back, { replace: true });
      } catch (e) {
        console.error("auth/session failed", e);
        setError("Sign-in didn't complete. Try again in a moment.");
      }
    })();
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen bg-ink-950 text-paper flex flex-col items-center justify-center px-6">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] glow-gold blur-3xl opacity-40 pointer-events-none" />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative text-center"
      >
        <div className="relative mx-auto w-24 h-24 mb-10">
          <span className="absolute inset-0 rounded-full border border-paper/20 animate-slow-pulse" />
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-transparent border-t-gold/70"
          />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gold" />
        </div>
        <div className="eyebrow mb-4">Signing you in</div>
        <p className="font-editorial text-3xl">Pulling your map together…</p>
        {error && <p className="mt-6 text-sm text-paper-muted" data-testid="auth-callback-error">{error}</p>}
      </motion.div>
    </div>
  );
}
