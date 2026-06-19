import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Nav from "@/components/Nav";
import YashNote from "@/components/sections/YashNote";
import { api } from "@/lib/api";

const METRIC_KEYS = ["clarity", "courage", "reflection", "openness", "conviction"];

// Build SVG polyline points for a 0..100 array on a 500x180 canvas with 40 padding
function arcPath(values) {
  if (!values?.length) return "";
  const w = 500, h = 180, padX = 30, padY = 20;
  const stepX = (w - padX * 2) / (values.length - 1);
  return values
    .map((v, i) => {
      const x = padX + i * stepX;
      const y = padY + (h - padY * 2) * (1 - Math.max(0, Math.min(100, v)) / 100);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function arcAreaPath(values) {
  const line = arcPath(values);
  if (!line) return "";
  const w = 500, padX = 30;
  const lastX = padX + (values.length - 1) * ((w - padX * 2) / (values.length - 1));
  return `${line} L${lastX},180 L${padX},180 Z`;
}

// Lay out constellation nodes deterministically by seed-like spread
function constellationLayout(nodes) {
  return nodes.map((n, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 + (n.kind === "strength" ? 0.3 : n.kind === "blind" ? 1.1 : 2.1);
    const radiusBase = n.kind === "strength" ? 140 : n.kind === "blind" ? 200 : 110;
    const wobble = ((i * 53) % 40) - 20;
    const r = radiusBase + wobble;
    return {
      ...n,
      x: 300 + Math.cos(angle) * r,
      y: 220 + Math.sin(angle) * (r * 0.65),
    };
  });
}

export default function Result() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    api.get(`/compass/${id}`)
      .then((r) => mounted && setData(r.data))
      .catch(() => mounted && setError(true));
    return () => { mounted = false; };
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

  const metrics = data.decision_metrics || {};
  const categories = data.category_distribution || [];
  const strengths_traj = data.strength_trajectory || [];
  const arc = data.growth_arc || [];
  const constellation = constellationLayout(data.constellation || []);

  // Aggregate for the hero stat strip — derived from the AI map
  const totalDecisions = arc.length ? Math.round(arc.reduce((a, b) => a + (b.value || 0), 0) / 5 * 1.4) : 42;
  const conviction = metrics.conviction || 70;
  const reflection = metrics.reflection || 60;
  const clarity = metrics.clarity || 65;

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* MAP HEADER */}
      <section className="pt-32 pb-20 relative overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] glow-gold blur-3xl opacity-50 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="eyebrow mb-8">Your map · {data.id.slice(0, 6)} · {data.decision_climate || "a working portrait"}</div>
            <h1 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
              {data.headline || "You are already becoming someone."}
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-editorial italic text-paper-muted max-w-3xl leading-snug">
              "{data.decision_style}"
            </p>
          </motion.div>
        </div>
      </section>

      {/* METRIC STRIP */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/5">
            {METRIC_KEYS.map((k, i) => {
              const v = metrics[k] ?? 0;
              return (
                <motion.div
                  key={k}
                  data-testid={`result-metric-${k}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-ink-950 p-6"
                >
                  <div className="text-[10px] tracking-widest uppercase text-paper-dim">{k}</div>
                  <div className="num text-4xl md:text-5xl mt-3 text-paper">{v}</div>
                  <div className="mt-4 h-px w-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${v}%` }}
                      transition={{ duration: 1.2, delay: 0.2 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      className="h-px bg-gold"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* GROWTH ARC + CATEGORIES */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Growth arc */}
          <motion.div
            data-testid="result-growth-arc"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="md:col-span-7 rounded-2xl border border-white/5 bg-ink-900/50 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="eyebrow">Your growth arc</div>
                <div className="font-editorial text-2xl mt-2">Quiet compounding.</div>
              </div>
              <div className="text-xs font-mono tracking-widest text-paper-dim">5 stops</div>
            </div>
            {arc.length > 0 && (
              <svg viewBox="0 0 500 220" className="w-full h-auto">
                <defs>
                  <linearGradient id="resultArcLine" x1="0" x2="1">
                    <stop offset="0" stopColor="#4FD1FF" />
                    <stop offset="1" stopColor="#C9A86A" />
                  </linearGradient>
                  <linearGradient id="resultArcArea" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#C9A86A" stopOpacity="0.25" />
                    <stop offset="1" stopColor="#C9A86A" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[40, 90, 140, 190].map((y) => (
                  <line key={y} x1="0" y1={y - 20} x2="500" y2={y - 20} stroke="rgba(248,247,244,0.05)" />
                ))}
                <path d={arcAreaPath(arc.map((p) => p.value))} fill="url(#resultArcArea)" />
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                  d={arcPath(arc.map((p) => p.value))}
                  fill="none"
                  stroke="url(#resultArcLine)"
                  strokeWidth="2"
                />
                {arc.map((p, i) => {
                  const w = 500, padX = 30;
                  const stepX = (w - padX * 2) / (arc.length - 1);
                  const x = padX + i * stepX;
                  const y = 20 + (180 - 40) * (1 - p.value / 100);
                  return (
                    <g key={p.label + i}>
                      <circle cx={x} cy={y} r="3.5" fill="#C9A86A" />
                      <text x={x} y="215" textAnchor="middle" fill="#71717A" fontFamily="JetBrains Mono" fontSize="10" letterSpacing="2">
                        {p.label.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </motion.div>

          {/* Categories */}
          <motion.div
            data-testid="result-categories"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1 }}
            className="md:col-span-5 rounded-2xl border border-white/5 bg-ink-900/50 p-8"
          >
            <div className="eyebrow">Where your attention lives</div>
            <div className="font-editorial text-2xl mt-2 mb-6">Your decision categories.</div>
            <div className="space-y-5">
              {categories.map((c, i) => (
                <div key={c.name + i}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-paper">{c.name}</span>
                    <span className="num text-paper-muted">{c.weight}%</span>
                  </div>
                  <div className="mt-2 h-px w-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, c.weight * 2)}%` }}
                      transition={{ duration: 1.1, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      className="h-px bg-gold"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* STRENGTH TRAJECTORY */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            data-testid="result-strength-trajectory"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="rounded-2xl border border-white/5 bg-ink-900/50 p-8"
          >
            <div className="flex items-baseline justify-between mb-10">
              <div>
                <div className="eyebrow">Strength trajectory</div>
                <div className="font-editorial text-2xl mt-2">Who you became without noticing.</div>
              </div>
              <div className="text-xs font-mono tracking-widest text-paper-dim">current standing</div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {strengths_traj.map((s, i) => (
                <div key={s.label + i}>
                  <div className="text-sm text-paper-muted">{s.label}</div>
                  <div className="num text-3xl text-paper mt-3">{s.current}</div>
                  <div className="mt-4 h-px w-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.current}%` }}
                      transition={{ duration: 1.2, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                      className="h-px bg-gold"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CONSTELLATION */}
      {constellation.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className="eyebrow mb-6">Your constellation</div>
            <div className="font-editorial text-3xl md:text-4xl mb-10">
              Strengths, blind spots, recurring patterns — plotted as a sky.
            </div>
            <div className="relative rounded-2xl border border-white/5 bg-ink-950 overflow-hidden" data-testid="result-constellation">
              <div className="absolute -top-24 left-1/3 w-[40vw] h-[40vw] glow-gold blur-3xl opacity-40 pointer-events-none" />
              <svg viewBox="0 0 600 440" className="w-full h-auto">
                <defs>
                  <radialGradient id="rstar" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="#C9A86A" stopOpacity="1" />
                    <stop offset="100%" stopColor="#C9A86A" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* faint connection lines from each strength to nearest blind */}
                {constellation.filter(n => n.kind === "strength").map((s, i) => {
                  const blinds = constellation.filter(n => n.kind === "blind");
                  const b = blinds[i % blinds.length];
                  if (!b) return null;
                  return (
                    <line key={`l${i}`} x1={s.x} y1={s.y} x2={b.x} y2={b.y} stroke="rgba(248,247,244,0.12)" strokeWidth="0.7" />
                  );
                })}
                {constellation.map((n, i) => {
                  const color = n.kind === "strength" ? "#C9A86A" : n.kind === "blind" ? "#4FD1FF" : "#F8F7F4";
                  const r = n.kind === "strength" ? 14 : n.kind === "blind" ? 10 : 8;
                  return (
                    <g key={n.label + i}>
                      <circle cx={n.x} cy={n.y} r={r} fill="url(#rstar)" opacity={0.55} />
                      <circle cx={n.x} cy={n.y} r="3" fill={color} />
                      <text x={n.x + 10} y={n.y + 4} fill={n.kind === "blind" ? "#A1A1AA" : "#F8F7F4"} fontFamily="JetBrains Mono" fontSize="9" letterSpacing="1">
                        {n.label.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="px-8 pb-8 flex flex-wrap gap-6 text-xs font-mono tracking-widest uppercase">
                <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gold" /> Strength</span>
                <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-glow" /> Blind spot</span>
                <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-paper" /> Pattern</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STRENGTHS / BLIND / GROWTH columns */}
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
                    <span className={`mt-3 w-2 h-px shrink-0 ${col.color === "gold" ? "bg-gold" : col.color === "glow" ? "bg-glow" : "bg-paper"}`} />
                    <span className="font-editorial text-2xl leading-snug text-paper">{it}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* NEXT STEP */}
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

      {/* OPERATING MANUAL */}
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

      {/* FUTURE LETTER */}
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

      {/* NOTE FROM YASH */}
      <YashNote />

      {/* CTA */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6 md:px-12 text-center">
          <p className="font-editorial italic text-xl text-paper-muted">
            "Most people repeat mistakes. Not because they are careless. Because they forget."
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/decisions" data-testid="result-journal-btn" className="btn-ghost">
              Open your journal
            </Link>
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
