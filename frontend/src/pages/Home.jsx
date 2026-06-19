import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Nav from "@/components/Nav";
import DecisionNetwork from "@/components/DecisionNetwork";

const DOORS = [
  {
    label: "i · the story",
    title: "Read the story.",
    body: "Five chapters on memory, decisions, and the patterns hiding in plain sight.",
    to: "/story",
    testId: "door-story",
    cta: "Begin chapter one →",
  },
  {
    label: "ii · the case study",
    title: "Walk through a life.",
    body: "Aarav Patel. Twenty-one. Four years of decisions, read back to him.",
    to: "/guest",
    testId: "door-guest",
    cta: "Enter the dossier →",
  },
  {
    label: "iii · your compass",
    title: "Generate your own.",
    body: "Five reflections, five signals, and a personal map you keep.",
    to: "/generate",
    testId: "door-generate",
    cta: "Take the reading →",
  },
];

export default function Home() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* HERO */}
      <section
        ref={heroRef}
        data-testid="hero-section"
        className="relative h-screen w-full overflow-hidden flex items-end pb-20 md:pb-28"
      >
        <div className="absolute inset-0">
          <DecisionNetwork density={80} />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-transparent to-ink-950" />
          <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[80vw] h-[60vw] glow-gold blur-3xl opacity-60" />
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12"
        >
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-12 bg-gold" />
            <span className="eyebrow">Decision Intelligence · Est. 2026</span>
          </div>

          <h1 className="font-editorial text-[44px] sm:text-6xl md:text-7xl lg:text-[112px] leading-[0.95] tracking-tight text-balance">
            Every decision <em className="font-italic-editorial text-gold">leaves a trace.</em>
          </h1>

          <p className="mt-10 max-w-2xl text-paper-muted text-lg md:text-xl leading-relaxed text-pretty">
            Compass transforms decisions, experiences, outcomes, and lessons into a living system of
            self-understanding. Not a productivity app. A mirror.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link to="/generate" data-testid="hero-generate-btn" className="btn-solid">
              Generate My Compass
            </Link>
            <Link to="/story" data-testid="hero-explore-btn" className="btn-ghost">
              Read the story →
            </Link>
            <Link to="/decisions" data-testid="hero-journal-btn" className="text-sm text-paper-muted hover:text-paper transition-colors ml-2">
              or start your journal
            </Link>
          </div>
        </motion.div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
          <span className="eyebrow text-paper-muted">Three doors</span>
          <span className="block w-px h-10 bg-paper/30 animate-slow-pulse" />
        </div>
      </section>

      {/* DOORS */}
      <section className="py-32 md:py-44 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mb-20"
          >
            <div className="eyebrow mb-6">Where to begin</div>
            <h2 className="font-editorial text-5xl md:text-6xl leading-[0.95] tracking-tight text-balance">
              Three ways in. <em className="font-italic-editorial text-gold">Choose one.</em>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
            {DOORS.map((d, i) => (
              <motion.div
                key={d.to}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="bg-ink-950"
              >
                <Link
                  to={d.to}
                  data-testid={d.testId}
                  className="group block h-full p-10 md:p-12 hover:bg-ink-900/70 transition-colors"
                >
                  <div className="eyebrow mb-8">{d.label}</div>
                  <h3 className="font-editorial text-4xl md:text-5xl leading-[1] tracking-tight">
                    {d.title}
                  </h3>
                  <p className="mt-6 text-paper-muted leading-relaxed">{d.body}</p>
                  <div className="mt-10 flex items-center gap-3 text-sm text-paper group-hover:text-gold transition-colors">
                    <span className="h-px w-10 bg-paper group-hover:bg-gold transition-colors" />
                    <span>{d.cta}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <p className="mt-20 font-editorial italic text-xl text-paper-muted max-w-2xl">
            "Most people remember their successes. Few remember the decisions that created them."
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row md:items-end md:justify-between gap-10">
          <div>
            <div className="font-editorial text-3xl">Compass</div>
            <p className="mt-2 text-sm text-paper-dim max-w-sm">
              Learn from your decisions. Discover who you're becoming.
            </p>
          </div>
          <div className="text-xs text-paper-dim font-mono tracking-widest uppercase">
            © 2026 · A quiet instrument for the examined life.
          </div>
        </div>
      </footer>
    </div>
  );
}
