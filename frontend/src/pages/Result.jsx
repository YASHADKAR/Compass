import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import Nav from "@/components/Nav";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Result() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    axios
      .get(`${API}/compass/${id}`)
      .then((r) => mounted && setData(r.data))
      .catch(() => mounted && setError(true));
    return () => {
      mounted = false;
    };
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-ink-950 text-paper flex items-center justify-center">
        <Nav />
        <div className="text-center">
          <p className="font-editorial text-3xl">This Compass could not be found.</p>
          <Link to="/generate" className="btn-solid inline-block mt-8">
            Generate a new one
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-ink-950 text-paper flex items-center justify-center">
        <Nav />
        <div className="eyebrow animate-slow-pulse">opening…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* Header / hero */}
      <section className="pt-32 pb-20 relative overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] glow-gold blur-3xl opacity-50 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 md:px-12 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="eyebrow mb-8">Your Compass · {data.id.slice(0, 6)}</div>
            <h1 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
              You are already <em className="font-italic-editorial text-gold">becoming someone.</em>
            </h1>
            <p className="mt-8 text-lg text-paper-muted max-w-2xl">
              Here is the shape of you, read back from your own words. Keep it. Argue with it.
              Return to it.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Decision style */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="eyebrow mb-6">Decision style</div>
          <p className="font-editorial text-3xl md:text-5xl leading-tight text-balance text-paper">
            "{data.decision_style}"
          </p>
        </div>
      </section>

      {/* Strengths · Blind spots · Growth */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
          {[
            { label: "Strengths", items: data.strengths, color: "gold" },
            { label: "Blind spots", items: data.blind_spots, color: "glow" },
            { label: "Growth opportunities", items: data.growth_opportunities, color: "paper" },
          ].map((col, ci) => (
            <motion.div
              key={col.label}
              data-testid={`result-col-${ci}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: ci * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="bg-ink-950 p-10"
            >
              <div className="eyebrow mb-6">{col.label}</div>
              <ul className="space-y-5">
                {col.items?.map((it, i) => (
                  <li key={i} className="flex gap-4 items-start">
                    <span
                      className={`mt-3 w-2 h-px shrink-0 ${
                        col.color === "gold"
                          ? "bg-gold"
                          : col.color === "glow"
                          ? "bg-glow"
                          : "bg-paper"
                      }`}
                    />
                    <span className="font-editorial text-2xl leading-snug text-paper">
                      {it}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Next step */}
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

      {/* Operating manual */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="eyebrow mb-8">Mini Personal Operating Manual</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
            {[
              ["Performs best when", data.operating_manual?.performs_best_when],
              ["Struggles when", data.operating_manual?.struggles_when],
              ["Hidden strengths", data.operating_manual?.hidden_strengths],
              ["Decision patterns", data.operating_manual?.decision_patterns],
            ].map(([label, items]) => (
              <div key={label} className="bg-ink-950 p-10">
                <div className="eyebrow mb-5">{label}</div>
                <ul className="space-y-3">
                  {(items || []).map((it, i) => (
                    <li key={i} className="flex gap-3 items-start text-paper">
                      <span className="mt-2 w-1 h-1 rounded-full bg-gold shrink-0" />
                      <span className="leading-snug">{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Future letter */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-1/2 top-1/3 -translate-x-1/2 w-[60vw] h-[60vw] glow-gold blur-3xl opacity-40" />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 md:px-12 text-center">
          <div className="eyebrow mb-8">A letter from your future self</div>
          <motion.p
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            className="font-editorial text-2xl md:text-3xl leading-[1.45] text-paper text-balance whitespace-pre-line"
          >
            {data.future_letter}
          </motion.p>
          <p className="mt-12 font-mono text-xs tracking-[0.32em] uppercase text-paper-dim">
            — you, later
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6 md:px-12 text-center">
          <p className="font-editorial italic text-xl text-paper-muted">
            "Most people repeat mistakes. Not because they are careless. Because they forget."
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/generate" data-testid="result-regen-btn" className="btn-ghost">
              Generate another
            </Link>
            <Link to="/" data-testid="result-home-btn" className="btn-solid">
              Return to the story
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
