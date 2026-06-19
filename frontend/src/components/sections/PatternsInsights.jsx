import { motion } from "framer-motion";

const PATTERNS = [
  {
    title: "Mentorship Multiplier",
    body: "Projects involving mentors outperform solo efforts.",
    confidence: 92,
  },
  {
    title: "Builder Mindset",
    body: "Learning through building creates stronger outcomes than learning through consuming.",
    confidence: 89,
  },
  {
    title: "Persistence Effect",
    body: "Most successful outcomes followed a period of public failure.",
    confidence: 95,
  },
  {
    title: "Opportunity Creator",
    body: "Proactive outreach generated more opportunities than applications ever did.",
    confidence: 87,
  },
];

export default function PatternsInsights() {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-120px" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl"
      >
        <div className="eyebrow mb-8">iii · the constellation</div>
        <h2 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
          Patterns hide <em className="font-italic-editorial text-gold">in plain sight.</em>
        </h2>
        <p className="mt-8 text-lg text-paper-muted leading-relaxed max-w-2xl">
          Strengths. Blind spots. The shape of your courage. Recurring detours.
          Plotted together, your life looks less like a list and more like a sky.
        </p>
      </motion.div>

      {/* Constellation SVG */}
      <div className="relative mt-20 rounded-2xl border border-white/5 bg-ink-950 overflow-hidden">
        <div className="absolute -top-32 left-1/3 w-[40vw] h-[40vw] glow-gold blur-3xl opacity-50 pointer-events-none" />
        <svg viewBox="0 0 1200 520" className="w-full h-auto">
          <defs>
            <radialGradient id="star" cx="50%" cy="50%">
              <stop offset="0%" stopColor="#C9A86A" stopOpacity="1" />
              <stop offset="100%" stopColor="#C9A86A" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* lines */}
          {[
            ["220,160", "380,90"],
            ["380,90", "540,180"],
            ["540,180", "700,120"],
            ["700,120", "880,200"],
            ["540,180", "660,320"],
            ["660,320", "820,380"],
            ["220,160", "320,300"],
            ["320,300", "480,400"],
            ["480,400", "660,320"],
            ["880,200", "1020,300"],
          ].map(([a, b], i) => {
            const [x1, y1] = a.split(",").map(Number);
            const [x2, y2] = b.split(",").map(Number);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(248,247,244,0.18)"
                strokeWidth="0.7"
              />
            );
          })}
          {[
            { x: 220, y: 160, label: "Curiosity", gold: true },
            { x: 380, y: 90, label: "Initiative" },
            { x: 540, y: 180, label: "Resilience", gold: true },
            { x: 700, y: 120, label: "Self-learning" },
            { x: 880, y: 200, label: "Builder Mindset", gold: true },
            { x: 1020, y: 300, label: "Mentorship" },
            { x: 320, y: 300, label: "Overcommitting", blind: true },
            { x: 480, y: 400, label: "Delayed Validation", blind: true },
            { x: 660, y: 320, label: "Persistence" },
            { x: 820, y: 380, label: "Public Building" },
          ].map((n, i) => (
            <g key={i}>
              <circle
                cx={n.x}
                cy={n.y}
                r={n.gold ? 14 : 8}
                fill="url(#star)"
                opacity={n.gold ? 0.7 : 0.4}
              />
              <circle
                cx={n.x}
                cy={n.y}
                r={3}
                fill={n.blind ? "#4FD1FF" : "#C9A86A"}
              />
              <text
                x={n.x + 10}
                y={n.y + 4}
                fill={n.blind ? "#A1A1AA" : "#F8F7F4"}
                fontFamily="JetBrains Mono"
                fontSize="10"
                letterSpacing="1"
              >
                {n.label.toUpperCase()}
              </text>
            </g>
          ))}
        </svg>

        {/* Legend */}
        <div className="px-8 pb-8 flex flex-wrap gap-6 text-xs font-mono tracking-widest uppercase">
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gold" /> Strength</span>
          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-glow" /> Blind spot</span>
          <span className="flex items-center gap-2 text-paper-dim">— Connection</span>
        </div>
      </div>

      {/* Pattern cards */}
      <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-6">
        {PATTERNS.map((p, i) => (
          <motion.div
            key={p.title}
            data-testid={`pattern-card-${i}`}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="group relative p-8 rounded-xl border border-white/5 bg-ink-900/60 backdrop-blur-md hover:border-gold/40 transition-colors duration-500"
          >
            <div className="flex items-start justify-between gap-6">
              <h3 className="font-editorial text-3xl leading-tight">{p.title}</h3>
              <span className="num text-sm text-gold tracking-widest">{p.confidence}%</span>
            </div>
            <p className="mt-5 text-paper-muted leading-relaxed max-w-md">{p.body}</p>
            <div className="mt-6 h-px w-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${p.confidence}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, delay: 0.2 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="h-px bg-gold"
              />
            </div>
          </motion.div>
        ))}
      </div>

      <p className="mt-16 font-editorial italic text-xl md:text-2xl text-paper-muted max-w-3xl">
        "The most valuable lessons in your life may already be behind you."
      </p>
    </div>
  );
}
