import { motion } from "framer-motion";

export default function DecisionDetail() {
  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 mt-32">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl"
      >
        <div className="eyebrow mb-6">Decision · 047</div>
        <h3 className="font-editorial text-4xl md:text-5xl leading-[1] tracking-tight">
          Launch the <em className="font-italic-editorial text-gold">startup prototype.</em>
        </h3>
      </motion.div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left — narrative */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="md:col-span-7 rounded-2xl border border-white/10 bg-ink-950 p-10"
        >
          {/* Alternatives */}
          <div>
            <div className="eyebrow mb-4">Alternatives considered</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { l: "Continue research", chosen: false },
                { l: "Pursue an internship", chosen: false },
                { l: "Launch the prototype", chosen: true },
              ].map((a) => (
                <div
                  key={a.l}
                  className={`p-4 rounded-lg border ${
                    a.chosen
                      ? "border-gold/60 bg-gold/5 text-paper"
                      : "border-white/10 bg-ink-900/50 text-paper-muted"
                  }`}
                >
                  <div className="text-sm">{a.l}</div>
                  {a.chosen && (
                    <div className="mt-2 text-[10px] font-mono tracking-widest uppercase text-gold">
                      — chosen
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Expected vs Actual */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-lg border border-white/10 bg-ink-900/50">
              <div className="eyebrow mb-2">Expected outcome</div>
              <p className="text-paper">Validate the idea.</p>
            </div>
            <div className="p-5 rounded-lg border border-white/10 bg-ink-900/50">
              <div className="eyebrow mb-2">Actual outcome</div>
              <p className="text-paper">Mixed. Validation came from people, not the product.</p>
            </div>
          </div>

          {/* Lessons */}
          <div className="mt-10">
            <div className="eyebrow mb-4">Lessons learned</div>
            <ul className="space-y-3 font-editorial text-2xl leading-snug text-paper">
              <li className="flex gap-3">
                <span className="mt-3 w-2 h-px bg-gold shrink-0" />
                <span>Customer conversations mattered more than coding.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-3 w-2 h-px bg-gold shrink-0" />
                <span>Feedback mattered more than assumptions.</span>
              </li>
            </ul>
          </div>
        </motion.div>

        {/* Right — meta + reflection */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="md:col-span-5 space-y-6"
        >
          <div className="rounded-2xl border border-white/10 bg-ink-900/60 p-8">
            <div className="eyebrow mb-6">Decision context</div>
            <dl className="grid grid-cols-2 gap-y-5 gap-x-6 text-sm">
              {[
                ["Date", "Mar 12, 2025"],
                ["Stakes", "High"],
                ["Reversibility", "Low"],
                ["Confidence", "68%"],
                ["Sleep", "5h"],
                ["Mood", "Anxious–decisive"],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col">
                  <dt className="text-[10px] tracking-widest uppercase text-paper-dim">{k}</dt>
                  <dd className="num text-paper mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-900/60 p-8">
            <div className="eyebrow mb-4">Pattern match</div>
            <p className="text-paper-muted leading-relaxed">
              This decision rhymes with{" "}
              <span className="text-gold">"Persistence Effect"</span> and{" "}
              <span className="text-gold">"Builder Mindset"</span> — both previously detected from
              his history.
            </p>
            <div className="mt-6 hairline" />
            <p className="mt-6 font-editorial italic text-lg text-paper">
              "He was not wrong to ship. He was wrong about what shipping would prove."
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
