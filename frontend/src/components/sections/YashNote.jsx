import { motion } from "framer-motion";

/**
 * A heartfelt founder note. Cinematic blur-to-focus reveal.
 */
export default function YashNote() {
  return (
    <section
      data-testid="yash-note"
      className="relative py-32 md:py-40 overflow-hidden border-t border-white/5"
    >
      <div className="absolute -top-32 right-0 w-[40vw] h-[40vw] glow-gold blur-3xl opacity-30 pointer-events-none" />
      <div className="relative max-w-3xl mx-auto px-6 md:px-12">
        <div className="flex items-center gap-3 mb-10">
          <span className="h-px w-10 bg-gold" />
          <span className="eyebrow">A note from Yash</span>
        </div>

        <motion.div
          initial={{ opacity: 0, filter: "blur(8px)", y: 16 }}
          whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-[22px] md:text-[28px] leading-[1.45] text-paper text-balance"
        >
          <p>
            This is a prototype I'm building in the open. The version you just saw is the
            start of something I want to spend years on.
          </p>
          <p className="mt-6">
            Soon you'll be able to{" "}
            <em className="font-italic-editorial text-gold">sign in</em>, log your decisions
            day by day, and watch the patterns build themselves over months and years —
            not five questions.
          </p>
          <p className="mt-6">
            Right now I'm building Compass with very little money and a lot of stubbornness.
            If something here gave you a flicker of recognition — that's the signal I'm
            working from.
          </p>
          <p className="mt-6 text-paper-muted italic">
            More coming. Slowly. Carefully. With you.
          </p>
        </motion.div>

        <div className="mt-12 flex items-center gap-4">
          <span className="font-editorial text-3xl text-paper">Yash</span>
          <span className="h-px w-12 bg-paper/30" />
          <span className="font-mono text-[10px] tracking-[0.32em] uppercase text-paper-dim">
            building · in public · 2026
          </span>
        </div>
      </div>
    </section>
  );
}
