import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth, startGoogleLogin } from "@/lib/auth";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading, signOut } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = () => setMenuOpen(false);
    if (menuOpen) {
      window.addEventListener("click", onClick);
      return () => window.removeEventListener("click", onClick);
    }
  }, [menuOpen]);

  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0];

  return (
    <header
      data-testid="site-nav"
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
        scrolled ? "bg-ink-950/70 backdrop-blur-xl border-b border-white/5" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
        <Link to="/" data-testid="nav-logo" className="flex items-center gap-3 group">
          <span className="relative w-6 h-6">
            <span className="absolute inset-0 rounded-full border border-paper/40 group-hover:border-gold transition-colors duration-500" />
            <span className="absolute left-1/2 top-1/2 w-px h-3 -translate-x-1/2 -translate-y-1/2 bg-gold rotate-45 origin-center" />
          </span>
          <span className="font-editorial text-xl tracking-tight">Compass</span>
        </Link>

        <nav className="hidden md:flex items-center gap-10 text-sm text-paper-muted">
          <Link to="/story" data-testid="nav-story" className="hover:text-paper transition-colors">Story</Link>
          <Link to="/guest" data-testid="nav-guest" className="hover:text-paper transition-colors">Case study</Link>
          <Link to="/decisions" data-testid="nav-journal" className="hover:text-paper transition-colors">Journal</Link>
          <Link to="/patterns" data-testid="nav-patterns-link" className="hover:text-paper transition-colors">Patterns</Link>
        </nav>

        <div className="flex items-center gap-3">
          {pathname !== "/generate" && (
            <Link to="/generate" data-testid="nav-generate-btn" className="btn-ghost text-sm">
              Generate My Compass
            </Link>
          )}

          {!loading && !user && (
            <button
              data-testid="nav-signin-btn"
              onClick={() => startGoogleLogin(pathname)}
              className="hidden md:inline-flex items-center gap-2 btn-solid text-sm"
            >
              Sign in
            </button>
          )}

          {!loading && user && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                data-testid="nav-user-btn"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 hover:border-gold/40 transition-colors"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt=""
                    className="w-6 h-6 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-gold/80 text-ink-950 text-xs font-mono flex items-center justify-center">
                    {firstName?.[0]?.toUpperCase() || "·"}
                  </span>
                )}
                <span className="hidden sm:block text-sm text-paper max-w-[100px] truncate">{firstName}</span>
              </button>
              {menuOpen && (
                <div
                  data-testid="nav-user-menu"
                  className="absolute right-0 mt-3 w-60 rounded-xl border border-white/10 bg-ink-900/95 backdrop-blur-xl shadow-2xl overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-white/5">
                    <div className="text-sm text-paper truncate">{user.name || firstName}</div>
                    <div className="text-xs text-paper-dim truncate">{user.email}</div>
                  </div>
                  <Link
                    to="/decisions"
                    data-testid="menu-journal"
                    className="block px-4 py-3 text-sm text-paper hover:bg-ink-800 transition-colors"
                  >
                    Your journal
                  </Link>
                  <Link
                    to="/patterns"
                    data-testid="menu-patterns"
                    className="block px-4 py-3 text-sm text-paper hover:bg-ink-800 transition-colors"
                  >
                    Your patterns
                  </Link>
                  <button
                    data-testid="menu-signout"
                    onClick={signOut}
                    className="w-full text-left px-4 py-3 text-sm text-paper-muted hover:bg-ink-800 hover:text-paper transition-colors border-t border-white/5"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
