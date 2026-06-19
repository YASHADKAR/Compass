import { motion } from "framer-motion";

const METRICS = [
  { label: "Total decisions", value: "63", sub: "logged across 4 years" },
  { label: "Lessons learned", value: "147", sub: "extracted from outcomes" },
  { label: "Success rate", value: "74%", sub: "weighted by stakes" },
  { label: "Growth score", value: "91%", sub: "trajectory · 12m" },
  { label: "Decision confidence", value: "82%", sub: "calibrated, not declared" },
];

const CATEGORIES = [
  { name: "Career", weight: 32 },
  { name: "Learning", weight: 24 },
  { name: "Relationships", weight: 18 },
  { name: "Money", weight: 12 },
  { name: "Health", weight: 8 },
  { name: "Identity", weight: 6 },
];

const STRENGTHS = [
  { label: "Initiative", from: 42, to: 86 },
  { label: "Persistence", from: 55, to: 91 },
  { label: "Communication", from: 38, to: 74 },
  { label: "Leadership", from: 21, to: 68 },
];

export default function GuestDashboard() {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 mt-32">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="eyebrow mb-6">Aarav · dossier metrics</div>
        <h3 className="font-editorial text-4xl md:text-5xl leading-[1] tracking-tight max-w-3xl">
          What four years <em className="font-italic-editorial text-gold">looked like.</em>
        </h3>
      </motion.div>

      {/* Metrics row */}
      <div className="mt-14 grid grid-cols-2 md:grid-cols-5 gap-px bg-white/5 rounded-xl overflow-hidden border border-white/5">
        {METRICS.map((m, i) => (
          <motion.div
            key={m.label}
            data-testid={`metric-${i}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="bg-ink-950 p-6 md:p-8"
          >
            <div className="text-[10px] tracking-widest uppercase text-paper-dim">{m.label}</div>
            <div className="num text-4xl md:text-5xl mt-3 text-paper">{m.value}</div>
            <div className="mt-2 text-xs text-paper-muted">{m.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Growth + categories */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Growth curve */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="md:col-span-7 rounded-xl border border-white/5 bg-ink-900/50 p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="eyebrow">Growth curve</div>
              <div className="font-editorial text-2xl mt-2">Quiet years compounded.</div>
            </div>
            <div className="text-xs font-mono tracking-widest text-paper-dim">2023 → 2026</div>
          </div>
          <svg viewBox="0 0 600 220" className="w-full h-auto">
            <defs>
              <linearGradient id="line" x1="0" x2="1">
                <stop offset="0" stopColor="#4FD1FF" />
                <stop offset="1" stopColor="#C9A86A" />
              </linearGradient>
              <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#C9A86A" stopOpacity="0.25" />
                <stop offset="1" stopColor="#C9A86A" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[40, 90, 140, 190].map((y) => (
              <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(248,247,244,0.05)" />
            ))}
            <motion.path
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
              d="M0,180 C80,178 120,170 160,150 C220,118 260,140 320,100 C380,62 430,60 480,40 C530,22 560,20 600,16"
              fill="none"
              stroke="url(#line)"
              strokeWidth="2"
            />
            <path
              d="M0,180 C80,178 120,170 160,150 C220,118 260,140 320,100 C380,62 430,60 480,40 C530,22 560,20 600,16 L600,220 L0,220 Z"
              fill="url(#area)"
            />
            {["2023", "2024", "2025", "2026"].map((y, i) => (
              <text
                key={y}
                x={20 + i * 195}
                y="215"
                fill="#71717A"
                fontFamily="JetBrains Mono"
                fontSize="10"
                letterSpacing="2"
              >
                {y}
              </text>
            ))}
          </svg>
        </motion.div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="md:col-span-5 rounded-xl border border-white/5 bg-ink-900/50 p-8"
        >
          <div className="eyebrow">Decision categories</div>
          <div className="font-editorial text-2xl mt-2 mb-8">Where his attention lived.</div>
          <div className="space-y-5">
            {CATEGORIES.map((c, i) => (
              <div key={c.name}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-paper">{c.name}</span>
                  <span className="num text-paper-muted">{c.weight}%</span>
                </div>
                <div className="mt-2 h-px w-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${c.weight * 2.5}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="h-px bg-gold"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Strength evolution */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="mt-16 rounded-xl border border-white/5 bg-ink-900/50 p-8"
      >
        <div className="flex items-baseline justify-between mb-10">
          <div>
            <div className="eyebrow">Strength evolution</div>
            <div className="font-editorial text-2xl mt-2">Who he became without noticing.</div>
          </div>
          <div className="text-xs font-mono tracking-widest text-paper-dim">2023 → 2026</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {STRENGTHS.map((s, i) => (
            <div key={s.label}>
              <div className="text-sm text-paper-muted">{s.label}</div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="num text-3xl text-paper">{s.to}</span>
                <span className="text-xs num text-glow">↑ {s.to - s.from}</span>
              </div>
              <div className="mt-4 relative h-px w-full bg-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${s.from}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-0 left-0 h-px bg-paper-dim"
                />
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${s.to}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.4 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-0 left-0 h-[2px] -mt-px bg-gold"
                />
              </div>
              <div className="mt-2 text-[10px] tracking-widest uppercase text-paper-dim num">
                from {s.from} · to {s.to}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
