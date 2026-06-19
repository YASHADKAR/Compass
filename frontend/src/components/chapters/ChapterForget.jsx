import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

export default function ChapterForget() {
  return (
    <section id="story" data-testid="section-forget" className="relative py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-120px" }}
          className="md:col-span-7"
        >
          <div className="eyebrow mb-8">i · forgetting</div>
          <h2 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
            Most people <em className="font-italic-editorial text-paper-muted">forget.</em>
          </h2>
          <p className="mt-10 max-w-xl text-lg text-paper-muted leading-relaxed">
            You made a choice in March. You felt sure. By December, the reason is gone — but the
            consequence stayed. Most people remember their successes. Few remember the decisions
            that created them.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2 }}
          className="md:col-span-5 md:pl-12 md:border-l md:border-white/10"
        >
          <div className="space-y-8 font-editorial text-2xl md:text-3xl leading-snug text-paper/80">
            <p className="italic opacity-90">"I think I changed my mind because of a meeting."</p>
            <p className="italic opacity-70">"There was a reason. It mattered."</p>
            <p className="italic opacity-50">"It will come back to me."</p>
            <p className="italic opacity-30">"…"</p>
          </div>
          <div className="mt-10 hairline" />
          <p className="mt-6 text-sm text-paper-dim font-mono tracking-wider">
            memory.fade() — 87% of important reasoning is lost within a year.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
