import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Nav from "@/components/Nav";
import DecisionNetwork from "@/components/DecisionNetwork";
import GuestJourney from "@/components/sections/GuestJourney";
import GuestDashboard from "@/components/sections/GuestDashboard";
import DecisionDetail from "@/components/sections/DecisionDetail";
import PatternsInsights from "@/components/sections/PatternsInsights";
import PersonalManual from "@/components/sections/PersonalManual";
import FutureSelf from "@/components/sections/FutureSelf";

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

export default function Home() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* HERO ------------------------------------------------------------- */}
      <section
        ref={heroRef}
        data-testid="hero-section"
        className="relative h-screen w-full overflow-hidden flex items-end pb-16 md:pb-28"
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
            <Link to="/decisions" data-testid="hero-journal-btn" className="btn-solid">
              Begin your journal
            </Link>
            <Link to="/generate" data-testid="hero-generate-btn" className="btn-ghost">
              Generate My Compass
            </Link>
            <a href="#story" data-testid="hero-explore-btn" className="text-sm text-paper-muted hover:text-paper transition-colors ml-2">
              or explore the journey →
            </a>
          </div>
        </motion.div>

        {/* Scroll cue */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10">
          <span className="eyebrow text-paper-muted">Scroll</span>
          <span className="block w-px h-10 bg-paper/30 animate-slow-pulse" />
        </div>
      </section>

      {/* SECTION 1 — Most people forget --------------------------------- */}
      <section id="story" data-testid="section-forget" className="relative py-32 md:py-48">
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

      {/* SECTION 2 — Your life is generating data ----------------------- */}
      <section id="data" data-testid="section-data" className="relative py-32 md:py-48 bg-ink-900/40">
        <div className="absolute -top-32 right-0 w-[40vw] h-[40vw] glow-cyan blur-3xl opacity-40 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 md:px-12">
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

          {/* Artistic visualization — orbiting rings */}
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

      {/* SECTION 3 — Patterns hide in plain sight ----------------------- */}
      <section id="patterns" data-testid="section-patterns" className="relative py-32 md:py-48">
        <PatternsInsights />
      </section>

      {/* SECTION 4 — Personal Operating Manual -------------------------- */}
      <section id="manual" data-testid="section-manual" className="relative py-32 md:py-48 bg-ink-900/40">
        <PersonalManual />
      </section>

      {/* SECTION 5 — Demo / Guest Journey ------------------------------- */}
      <section id="journey" data-testid="section-journey" className="relative py-32 md:py-48">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-120px" }}
            className="max-w-3xl mb-20"
          >
            <div className="eyebrow mb-8">v · the demonstration</div>
            <h2 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
              Walk through <em className="font-italic-editorial text-gold">a life</em>.
            </h2>
            <p className="mt-8 text-lg text-paper-muted leading-relaxed">
              Meet Aarav. Twenty-one. Building toward research and a company at the same time.
              Three years of decisions, captured. This is what Compass returned to him.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#aarav-timeline" data-testid="demo-guest-btn" className="btn-ghost">
                Guest Journey
              </a>
              <Link to="/generate" data-testid="demo-generate-btn" className="btn-solid">
                Or Generate Your Own
              </Link>
            </div>
          </motion.div>
        </div>

        <GuestJourney />
        <GuestDashboard />
        <DecisionDetail />
      </section>

      {/* FUTURE SELF ---------------------------------------------------- */}
      <FutureSelf />

      {/* FOOTER --------------------------------------------------------- */}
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
