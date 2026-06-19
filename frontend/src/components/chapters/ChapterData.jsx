import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

export default function ChapterData() {
  return (
    <section id="data" data-testid="section-data" className="relative py-16 md:py-24">
      <div className="absolute -top-32 right-0 w-[40vw] h-[40vw] glow-cyan blur-3xl opacity-40 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-120px" }}
          className="max-w-3xl"
        >
          <div className="eyebrow mb-8">ii · generation</div>
          <h2 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
            Your life is <em className="font-italic-editorial text-glow">generating data.</em>
          </h2>
          <p className="mt-8 text-lg text-paper-muted leading-relaxed max-w-2xl">
            Decisions. Detours. Refusals. Quiet courage. Every choice is a data point —
            and the patterns are already there, waiting to be read.
          </p>
        </motion.div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/5 bg-ink-950">
            <svg viewBox="0 0 600 450" className="absolute inset-0 w-full h-full">
              <defs>
                <radialGradient id="g1" cx="50%" cy="50%">
                  <stop offset="0%" stopColor="#C9A86A" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#C9A86A" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="300" cy="225" r="190" fill="url(#g1)" />
              {[1, 2, 3, 4].map((i) => (
                <circle
                  key={i}
                  cx="300"
                  cy="225"
                  r={40 + i * 40}
                  fill="none"
                  stroke="rgba(248,247,244,0.12)"
                  strokeDasharray={i === 2 ? "2 4" : "0"}
                />
              ))}
              {Array.from({ length: 36 }).map((_, i) => {
                const angle = (i / 36) * Math.PI * 2;
                const r = 60 + (i % 4) * 40;
                const x = 300 + Math.cos(angle) * r;
                const y = 225 + Math.sin(angle) * r;
                const gold = i % 7 === 0;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={gold ? 3 : 1.6}
                    fill={gold ? "#C9A86A" : "#4FD1FF"}
                    opacity={gold ? 0.95 : 0.55}
                  />
                );
              })}
              <text x="300" y="232" textAnchor="middle" fill="#F8F7F4" fontFamily="JetBrains Mono" fontSize="11" letterSpacing="2">
                YOU · 2026
              </text>
            </svg>
          </div>

          <div className="md:col-span-5 space-y-8">
            {[
              { label: "decisions captured", value: "1,284" },
              { label: "experiences indexed", value: "3,907" },
              { label: "lessons surfaced", value: "412" },
              { label: "patterns detected", value: "27" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-baseline justify-between border-b border-white/5 pb-4"
              >
                <span className="eyebrow text-paper-dim">{stat.label}</span>
                <span className="num text-3xl text-paper">{stat.value}</span>
              </motion.div>
            ))}
            <p className="text-sm text-paper-muted italic font-editorial text-lg">
              "Every version of you leaves clues for the next."
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
