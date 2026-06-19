import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
            <Link
              to="/generate"
              data-testid="nav-generate-btn"
              className="btn-ghost text-sm"
            >
              Generate My Compass
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
