import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";

/**
 * Small cinematic greeting that appears once after sign-in (or once per page-load
 * for a returning logged-in user). Auto-dismisses after a few seconds.
 */
export default function WelcomeBack() {
  const { user, loading } = useAuth();
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (loading || !user || shown) return;
    const justSignedIn = window.sessionStorage.getItem("compass_just_signed_in") === "1";
    const greetedKey = "compass_greeted_at";
    const greetedAt = window.sessionStorage.getItem(greetedKey);
    // Greet on first auth in this tab OR right after a fresh login
    if (justSignedIn || !greetedAt) {
      setVisible(true);
      setShown(true);
      window.sessionStorage.setItem(greetedKey, new Date().toISOString());
      window.sessionStorage.removeItem("compass_just_signed_in");
      const t = setTimeout(() => setVisible(false), 4400);
      return () => clearTimeout(t);
    }
  }, [user, loading, shown]);

  if (!user) return null;
  const firstName = (user.name || user.email || "you").split(" ")[0];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="welcome-back"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[55] px-5 py-3 rounded-full border border-gold/40 bg-ink-900/90 backdrop-blur-xl shadow-2xl"
        >
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-gold animate-slow-pulse" />
            <span className="font-editorial text-base md:text-lg text-paper">
              Welcome back, <em className="font-italic-editorial text-gold">{firstName}</em>.
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
