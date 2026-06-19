import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Nav from "@/components/Nav";
import PatternsInsights from "@/components/sections/PatternsInsights";
import PersonalManual from "@/components/sections/PersonalManual";
import FutureSelf from "@/components/sections/FutureSelf";
import ChapterForget from "@/components/chapters/ChapterForget";
import ChapterData from "@/components/chapters/ChapterData";

const CHAPTERS = [
  { slug: "forget", title: "Most people forget.", num: "I", render: () => <ChapterForget /> },
  { slug: "data", title: "Your life is generating data.", num: "II", render: () => <ChapterData /> },
  { slug: "patterns", title: "Patterns hide in plain sight.", num: "III", render: () => <PatternsInsights /> },
  { slug: "manual", title: "Meet your Personal Operating Manual.", num: "IV", render: () => <PersonalManual /> },
  { slug: "future", title: "A letter from your future self.", num: "V", render: () => <FutureSelf /> },
];

export default function Story() {
  const { chapter } = useParams();
  const navigate = useNavigate();
  const idx = Math.max(0, CHAPTERS.findIndex((c) => c.slug === chapter));
  const current = CHAPTERS[idx];

  // Scroll to top on chapter change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [idx]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight" && idx < CHAPTERS.length - 1) {
        navigate(`/story/${CHAPTERS[idx + 1].slug}`);
      } else if (e.key === "ArrowLeft" && idx > 0) {
        navigate(`/story/${CHAPTERS[idx - 1].slug}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, navigate]);

  const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
  const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* Chapter rail (top) */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-ink-950/70 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-14 flex items-center justify-between gap-6 overflow-x-auto">
          <div className="flex items-center gap-6">
            {CHAPTERS.map((c, i) => (
              <Link
                key={c.slug}
                to={`/story/${c.slug}`}
                data-testid={`chapter-rail-${c.slug}`}
                className={`flex items-center gap-2 text-xs font-mono tracking-[0.25em] uppercase whitespace-nowrap transition-colors ${
                  i === idx ? "text-gold" : "text-paper-dim hover:text-paper"
                }`}
              >
                <span className="num">{c.num}</span>
                <span className={`hidden md:inline ${i === idx ? "text-paper" : ""}`}>
                  {c.slug}
                </span>
                {i === idx && <span className="hidden md:block w-6 h-px bg-gold" />}
              </Link>
            ))}
          </div>
          <div className="text-[10px] num text-paper-dim shrink-0">
            {String(idx + 1).padStart(2, "0")} / {String(CHAPTERS.length).padStart(2, "0")}
          </div>
        </div>
        {/* Progress hairline */}
        <div className="h-px bg-white/5 relative">
          <motion.div
            key={idx}
            initial={{ width: 0 }}
            animate={{ width: `${((idx + 1) / CHAPTERS.length) * 100}%` }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0 h-px bg-gold"
          />
        </div>
      </div>

      {/* Chapter content with transitions */}
      <main className="pt-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.slug}
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {current.render()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Prev / Next footer */}
      <section className="border-t border-white/5 mt-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid grid-cols-2 gap-6">
          <div>
            {prev ? (
              <Link
                to={`/story/${prev.slug}`}
                data-testid="chapter-prev"
                className="group block"
              >
                <div className="eyebrow mb-3 text-paper-dim">← Previous</div>
                <div className="font-editorial text-3xl md:text-4xl leading-tight group-hover:text-gold transition-colors">
                  {prev.title}
                </div>
              </Link>
            ) : (
              <Link
                to="/"
                data-testid="chapter-back-home"
                className="group block"
              >
                <div className="eyebrow mb-3 text-paper-dim">← Back</div>
                <div className="font-editorial text-3xl md:text-4xl leading-tight group-hover:text-gold transition-colors">
                  Return home.
                </div>
              </Link>
            )}
          </div>
          <div className="text-right">
            {next ? (
              <Link
                to={`/story/${next.slug}`}
                data-testid="chapter-next"
                className="group block"
              >
                <div className="eyebrow mb-3 text-paper-dim">Next →</div>
                <div className="font-editorial text-3xl md:text-4xl leading-tight group-hover:text-gold transition-colors">
                  {next.title}
                </div>
              </Link>
            ) : (
              <Link
                to="/generate"
                data-testid="chapter-finish-cta"
                className="group block"
              >
                <div className="eyebrow mb-3 text-paper-dim">When you're ready →</div>
                <div className="font-editorial text-3xl md:text-4xl leading-tight group-hover:text-gold transition-colors">
                  Take your own reading.
                </div>
              </Link>
            )}
          </div>
        </div>
        <div className="text-center pb-10 text-xs font-mono tracking-widest uppercase text-paper-dim">
          ← → arrow keys to navigate
        </div>
      </section>
    </div>
  );
}
