import { motion } from "framer-motion";

const SECTIONS = [
  {
    label: "Performs best when",
    items: [
      "Working toward ambitious, specific goals.",
      "Receiving feedback while the work is still warm.",
      "Building publicly with a small, honest audience.",
      "Held accountable by a single trusted person.",
    ],
  },
  {
    label: "Struggles when",
    items: [
      "Managing too many open projects.",
      "Working in long stretches of isolation.",
      "Delaying decisions that feel reversible.",
    ],
  },
  {
    label: "Hidden strengths",
    items: ["Curiosity.", "Resilience.", "Self-learning.", "Initiative."],
  },
  {
    label: "Blind spots",
    items: ["Overcommitting.", "Underestimating timelines.", "Delaying validation."],
  },
  {
    label: "Decision patterns",
    items: [
      "Mentorship reliably improves outcomes.",
      "Clear goals improve execution by ~2x.",
      "Testing an assumption early saves a quarter.",
    ],
  },
  {
    label: "Growth forecast",
    items: [
      "Leadership is likely a future strength.",
      "Entrepreneurship rewards your bias toward shipping.",
      "Research thrives when paired with a co-author.",
    ],
  },
];

export default function PersonalManual() {
  return (
    <div className="relative">
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "url('https://images.pexels.com/photos/21926654/pexels-photo-21926654.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          mixBlendMode: "screen",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 to-ink-950/80 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 md:grid-cols-12 gap-12 items-end"
        >
          <div className="md:col-span-7">
            <div className="eyebrow mb-8">iv · classified</div>
            <h2 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
              Meet your <em className="font-italic-editorial text-gold">Personal</em> Operating Manual.
            </h2>
          </div>
          <div className="md:col-span-5">
            <p className="text-lg text-paper-muted leading-relaxed">
              Not a productivity report. A quiet dossier on how you actually work,
              decide, and become. Written from your own life back to you.
            </p>
          </div>
        </motion.div>

        {/* Dossier */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-20 rounded-2xl border border-white/10 bg-ink-950/80 backdrop-blur-xl overflow-hidden"
        >
          {/* Header band */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-8 md:px-12 py-6 border-b border-white/10">
            <div className="flex items-center gap-4">
              <span className="w-2 h-2 rounded-full bg-gold animate-slow-pulse" />
              <span className="font-mono text-xs tracking-[0.32em] uppercase text-paper-muted">
                Compass · Dossier 001
              </span>
            </div>
            <div className="font-mono text-xs tracking-widest uppercase text-paper-dim">
              Confidential · for one reader
            </div>
          </div>

          {/* Body */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
            {/* Side caption */}
            <div className="md:col-span-4 p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/10">
              <div className="eyebrow mb-6">Subject</div>
              <p className="font-editorial text-4xl md:text-5xl leading-tight">
                The version of you that <em className="font-italic-editorial text-gold">keeps showing up.</em>
              </p>
              <p className="mt-8 text-sm text-paper-muted leading-relaxed">
                The manual updates as you do. Today's edition is built from this year's decisions —
                the obvious ones and the ones you almost missed.
              </p>
              <div className="mt-10 hairline" />
              <div className="mt-6 grid grid-cols-3 gap-6">
                {[
                  { l: "Decisions", v: "63" },
                  { l: "Lessons", v: "147" },
                  { l: "Growth", v: "91%" },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="num text-2xl text-paper">{s.v}</div>
                    <div className="text-[10px] tracking-widest uppercase text-paper-dim mt-1">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sections grid */}
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2">
              {SECTIONS.map((s, i) => (
                <div
                  key={s.label}
                  className={`p-8 md:p-10 border-white/10 ${
                    i % 2 === 0 ? "sm:border-r" : ""
                  } ${i < SECTIONS.length - 2 ? "border-b" : ""}`}
                >
                  <div className="eyebrow mb-5">{s.label}</div>
                  <ul className="space-y-3 text-paper">
                    {s.items.map((it) => (
                      <li key={it} className="flex gap-3 items-start text-[15px] leading-snug">
                        <span className="mt-2 w-1 h-1 rounded-full bg-gold shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="px-8 md:px-12 py-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-paper-muted font-editorial italic">
              "Your story is not random. The patterns are waiting to be discovered."
            </p>
            <span className="font-mono text-[10px] tracking-[0.32em] uppercase text-paper-dim">
              edition · 2026 · revision 01
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
