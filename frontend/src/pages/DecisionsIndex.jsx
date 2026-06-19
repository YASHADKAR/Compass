import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Nav from "@/components/Nav";
import { api } from "@/lib/api";
import { getSessionId } from "@/lib/session";

function relativeDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

const STAKE_DOT = {
  low: "bg-paper-dim",
  medium: "bg-glow",
  high: "bg-gold",
};

export default function DecisionsIndex() {
  const [decisions, setDecisions] = useState(null);
  const [stats, setStats] = useState(null);
  const sessionId = getSessionId();

  useEffect(() => {
    let alive = true;
    Promise.all([
      api.get("/decisions", { params: { session_id: sessionId } }),
      api.get("/decisions/stats", { params: { session_id: sessionId } }),
    ])
      .then(([d, s]) => {
        if (!alive) return;
        setDecisions(d.data);
        setStats(s.data);
      })
      .catch(() => alive && setDecisions([]));
    return () => {
      alive = false;
    };
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      <section className="pt-32 pb-12 border-b border-white/5 relative overflow-hidden">
        <div className="absolute -top-40 right-0 w-[40vw] h-[40vw] glow-gold blur-3xl opacity-40 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
            <div>
              <div className="eyebrow mb-6">Your journal</div>
              <h1 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight">
                A decision <em className="font-italic-editorial text-gold">held in the open.</em>
              </h1>
              <p className="mt-6 text-paper-muted text-lg max-w-2xl">
                Log a decision while the reason is still warm. Return when the outcome
                arrives. The patterns will surface on their own.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/patterns" data-testid="journal-patterns-btn" className="btn-ghost">
                Surface my patterns →
              </Link>
              <Link to="/decisions/new" data-testid="journal-new-btn" className="btn-solid">
                Log a decision
              </Link>
            </div>
          </div>

          {/* stats strip */}
          {stats && (
            <div className="mt-14 grid grid-cols-2 md:grid-cols-5 gap-px bg-white/5 rounded-xl overflow-hidden border border-white/5">
              {[
                { l: "Logged", v: stats.total },
                { l: "Reflected", v: stats.reflected },
                { l: "Success rate", v: `${stats.success_rate}%` },
                { l: "Avg confidence", v: `${stats.avg_confidence}%` },
                { l: "Lessons", v: stats.lessons_count },
              ].map((s, i) => (
                <div key={s.l} data-testid={`journal-stat-${i}`} className="bg-ink-950 p-5">
                  <div className="text-[10px] tracking-widest uppercase text-paper-dim">{s.l}</div>
                  <div className="num text-2xl md:text-3xl mt-2 text-paper">{s.v}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {decisions === null && (
            <div className="eyebrow animate-slow-pulse">opening journal…</div>
          )}

          {decisions && decisions.length === 0 && (
            <div className="py-24 text-center max-w-2xl mx-auto">
              <p className="font-editorial italic text-3xl md:text-4xl text-paper-muted text-balance">
                "The most valuable lessons in your life may already be behind you."
              </p>
              <p className="mt-8 text-paper-muted">
                Your journal is quiet. Begin with one decision — the one still echoing this week.
              </p>
              <Link
                to="/decisions/new"
                data-testid="journal-empty-cta"
                className="btn-solid inline-block mt-10"
              >
                Log your first decision
              </Link>
            </div>
          )}

          {decisions && decisions.length > 0 && (
            <ul className="space-y-3" data-testid="decision-list">
              {decisions.map((d, i) => (
                <motion.li
                  key={d.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to={`/decisions/${d.id}`}
                    data-testid={`decision-row-${i}`}
                    className="group flex flex-col md:flex-row md:items-center gap-4 md:gap-8 p-6 rounded-xl border border-white/5 bg-ink-900/40 hover:border-gold/40 hover:bg-ink-900/70 transition-colors"
                  >
                    <div className="flex items-center gap-4 md:w-48 shrink-0">
                      <span className={`w-2 h-2 rounded-full ${STAKE_DOT[d.stakes] || "bg-paper-dim"}`} />
                      <span className="num text-sm text-paper-muted">
                        {relativeDate(d.decided_at)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-editorial text-2xl md:text-3xl leading-tight text-paper truncate">
                        {d.title}
                      </div>
                      {d.context && (
                        <p className="mt-1 text-sm text-paper-muted line-clamp-1">{d.context}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4 shrink-0 text-xs font-mono tracking-widest uppercase">
                      <span className="text-paper-dim">{d.category}</span>
                      <span
                        className={`px-3 py-1 rounded-full border ${
                          d.reflected_at
                            ? "border-gold/40 text-gold"
                            : "border-white/10 text-paper-muted"
                        }`}
                      >
                        {d.reflected_at ? "Reflected" : "Open"}
                      </span>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
