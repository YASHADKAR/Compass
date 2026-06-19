import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Nav from "@/components/Nav";
import GuestJourney from "@/components/sections/GuestJourney";
import GuestDashboard from "@/components/sections/GuestDashboard";
import DecisionDetail from "@/components/sections/DecisionDetail";

export default function Guest() {
  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* Hero */}
      <section className="pt-32 pb-12 relative overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] glow-gold blur-3xl opacity-40 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="eyebrow mb-8">case study · 001 · open dossier</div>
            <h1 className="font-editorial text-5xl md:text-7xl leading-[0.95] tracking-tight text-balance">
              Walk through <em className="font-italic-editorial text-gold">a life.</em>
            </h1>
            <p className="mt-8 text-lg text-paper-muted leading-relaxed max-w-2xl">
              Meet Aarav. Twenty-one. Building toward research and a company at the same time.
              Three years of decisions, captured in real time, read in retrospect.
              This is what Compass returned to him.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Aarav timeline */}
      <GuestJourney />

      {/* Aarav dashboard */}
      <GuestDashboard />

      {/* Decision detail */}
      <DecisionDetail />

      {/* CTA */}
      <section className="py-32 border-t border-white/5 mt-24">
        <div className="max-w-3xl mx-auto px-6 md:px-12 text-center">
          <p className="font-editorial italic text-2xl md:text-3xl text-paper-muted text-balance">
            "Imagine if your past self could help your future self."
          </p>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link to="/" data-testid="guest-back-btn" className="btn-ghost">
              ← Back home
            </Link>
            <Link to="/generate" data-testid="guest-generate-btn" className="btn-solid">
              Read your own dossier →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
