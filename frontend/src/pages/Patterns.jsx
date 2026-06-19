import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Nav from "@/components/Nav";
import { api } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const READING = [
  "Reading your decisions…",
  "Aligning outcomes with intentions…",
  "Surfacing recurring patterns…",
  "Identifying strengths in motion…",
  "Locating quiet blind spots…",
  "Composing your reading…",
];

export default function Patterns() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [analyzing, setAnalyzing] = useState(true);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = getSessionId();
    let alive = true;
    const minHold = new Promise((r) => setTimeout(r, 3800));
    Promise.all([
      api.get(`/decisions/patterns/${id}`).catch((e) => {
        if (e?.response?.status === 404) return { data: { __empty: true } };
        throw e;
      }),
      minHold,
    ])
      .then(([r]) => {
        if (!alive) return;
        if (r.data.__empty) {
          setError("empty");
        } else {
          setData(r.data);
        }
        setAnalyzing(false);
      })
      .catch(() => {
        if (!alive) return;
        setError("server");
        setAnalyzing(false);
      });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!analyzing) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % READING.length), 950);
    return () => clearInterval(t);
  }, [analyzing]);

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      <AnimatePresence>
        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink-950 z-50 flex flex-col items-center justify-center px-6"
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] glow-gold blur-3xl opacity-40 pointer-events-none" />
            <div className="relative text-center">
              <div className="relative mx-auto w-24 h-24 mb-12">
                <span className="absolute inset-0 rounded-full border border-paper/20 animate-slow-pulse" />
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-transparent border-t-gold/60"
                />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gold" />
              </div>
              <div className="eyebrow mb-6">Compass · reading</div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="font-editorial text-3xl md:text-4xl"
                >
                  {READING[idx]}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!analyzing && error === "empty" && (
        <section className="pt-40 pb-32">
          <div className="max-w-2xl mx-auto px-6 md:px-12 text-center">
            <div className="eyebrow mb-6">No data yet</div>
            <h1 className="font-editorial text-4xl md:text-5xl leading-[1] tracking-tight">
              The constellation needs <em className="font-italic-editorial text-gold">a sky.</em>
            </h1>
            <p className="mt-6 text-paper-muted">
              Log a few decisions first. Then return and Compass will read them back to you.
            </p>
            <Link to="/decisions/new" data-testid="patterns-empty-cta" className="btn-solid inline-block mt-10">
              Log a decision
            </Link>
          </div>
        </section>
      )}

      {!analyzing && error === "server" && (
        <section className="pt-40 pb-32">
          <div className="max-w-2xl mx-auto px-6 md:px-12 text-center">
            <p className="font-editorial text-3xl">Something went quiet.</p>
            <p className="mt-4 text-paper-muted">Try again in a moment.</p>
          </div>
        </section>
      )}

      {!analyzing && data && (
        <>
          <section className="pt-32 pb-12 relative overflow-hidden">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[70vw] h-[70vw] glow-gold blur-3xl opacity-40 pointer-events-none" />
            <div className="relative max-w-5xl mx-auto px-6 md:px-12">
              <div className="eyebrow mb-6">
                A reading of {data.decision_count} decision{data.decision_count === 1 ? "" : "s"}
                {data.reflected_count > 0 ? ` · ${data.reflected_count} reflected` : ""}
              </div>
              <h1 className="font-editorial text-4xl md:text-6xl leading-[1] tracking-tight text-balance">
                {data.summary}
              </h1>
            </div>
          </section>

          <section className="py-16">
            <div className="max-w-7xl mx-auto px-6 md:px-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.patterns?.map((p, i) => (
                  <motion.div
                    key={p.title + i}
                    data-testid={`pattern-${i}`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="group p-8 rounded-xl border border-white/5 bg-ink-900/60 hover:border-gold/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-6">
                      <h3 className="font-editorial text-3xl leading-tight">{p.title}</h3>
                      <span className="num text-sm text-gold tracking-widest">{p.confidence}%</span>
                    </div>
                    <p className="mt-5 text-paper-muted leading-relaxed">{p.body}</p>
                    <div className="mt-6 h-px w-full bg-white/5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${p.confidence}%` }}
                        transition={{ duration: 1.3, delay: 0.2 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                        className="h-px bg-gold"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-16">
            <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
              <div className="bg-ink-950 p-10">
                <div className="eyebrow mb-5">Strengths</div>
                <ul className="space-y-3">
                  {data.strengths?.map((s, i) => (
                    <li key={i} className="flex gap-3 items-start">
                      <span className="mt-3 w-2 h-px bg-gold shrink-0" />
                      <span className="font-editorial text-2xl">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-ink-950 p-10">
                <div className="eyebrow mb-5">Blind spots</div>
                <ul className="space-y-3">
                  {data.blind_spots?.map((s, i) => (
                    <li key={i} className="flex gap-3 items-start">
                      <span className="mt-3 w-2 h-px bg-glow shrink-0" />
                      <span className="font-editorial text-2xl">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="py-16">
            <div className="max-w-5xl mx-auto px-6 md:px-12">
              <div className="rounded-2xl border border-gold/30 bg-gold/[0.04] p-10 md:p-14">
                <div className="eyebrow mb-4">Suggested next step</div>
                <p className="font-editorial text-3xl md:text-4xl leading-tight text-paper">
                  {data.suggested_next_step}
                </p>
              </div>
            </div>
          </section>

          <section className="py-24 border-t border-white/5">
            <div className="max-w-3xl mx-auto px-6 md:px-12 text-center">
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link to="/decisions" data-testid="patterns-journal-btn" className="btn-ghost">
                  Back to journal
                </Link>
                <Link to="/decisions/new" data-testid="patterns-new-btn" className="btn-solid">
                  Log another decision
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
