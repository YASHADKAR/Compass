import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Nav from "@/components/Nav";
import { api } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const QUESTIONS = [
  {
    type: "text",
    key: "achieving",
    eyebrow: "01 · the present",
    title: "What are you currently trying to achieve?",
    sub: "Write it the way you'd say it out loud. One or two sentences.",
    placeholder: "I'm trying to…",
  },
  {
    type: "text",
    key: "recent_decision",
    eyebrow: "02 · the recent",
    title: "What important decision did you make recently?",
    sub: "Big or small. The one that's still echoing.",
    placeholder: "Last month I decided to…",
  },
  {
    type: "text",
    key: "struggling_with",
    eyebrow: "03 · the open loop",
    title: "What decision are you struggling with now?",
    sub: "The one you keep returning to without resolving.",
    placeholder: "I can't seem to decide whether…",
  },
  {
    type: "text",
    key: "greatest_strength",
    eyebrow: "04 · the thread",
    title: "What is your greatest strength?",
    sub: "In your own words. Don't sell it. Just say it.",
    placeholder: "I notice I'm the one who…",
  },
  {
    type: "text",
    key: "challenge",
    eyebrow: "05 · the friction",
    title: "What challenge holds you back most often?",
    sub: "Not your worst flaw. Your most recurring one.",
    placeholder: "I tend to…",
  },
  {
    type: "mcq",
    key: "mcq_under_pressure",
    eyebrow: "06 · under pressure",
    title: "When facing a hard decision, you usually…",
    sub: "Pick the one closest to true. There's no right answer.",
    options: [
      "Sleep on it.",
      "Talk it out with someone you trust.",
      "Decide quickly and adjust on the way.",
      "Write it down to think clearly.",
    ],
  },
  {
    type: "mcq",
    key: "mcq_regret_pattern",
    eyebrow: "07 · the recurring regret",
    title: "Looking back, your biggest regret pattern is…",
    sub: "The mistake that keeps wearing the same costume.",
    options: [
      "Acting too fast.",
      "Waiting too long.",
      "Listening to the wrong voice.",
      "Ignoring your gut.",
    ],
  },
  {
    type: "mcq",
    key: "mcq_failure_response",
    eyebrow: "08 · after a fall",
    title: "When something goes wrong, you tend to…",
    sub: "Be honest. The default move is what counts.",
    options: [
      "Analyze it deeply.",
      "Move on quickly.",
      "Blame the circumstances.",
      "Try again, harder.",
    ],
  },
  {
    type: "mcq",
    key: "mcq_best_decisions",
    eyebrow: "09 · the source",
    title: "Most of your best decisions came from…",
    sub: "Where the wins actually came from — not where the books say they should.",
    options: [
      "Careful planning.",
      "A gut feeling that wouldn't quiet down.",
      "Advice from one specific person.",
      "Necessity. The wall in front of you.",
    ],
  },
  {
    type: "mcq",
    key: "mcq_risk_relationship",
    eyebrow: "10 · with risk",
    title: "Your relationship with risk is…",
    sub: "Not how it looks. How it actually feels in your chest.",
    options: [
      "Calculated. You weigh it.",
      "Avoidant. You move around it.",
      "Curious. You walk towards it.",
      "Impulsive. You jump first, look later.",
    ],
  },
];

const ANALYZING = [
  "Reading your reflections…",
  "Folding in your signals…",
  "Mapping decision threads…",
  "Surfacing recurring patterns…",
  "Identifying hidden strengths…",
  "Locating blind spots…",
  "Plotting your growth arc…",
  "Composing your operating manual…",
  "Writing the letter from your future self…",
];

export default function Generate() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(
    Object.fromEntries(QUESTIONS.map((q) => [q.key, ""]))
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeIdx, setAnalyzeIdx] = useState(0);
  const [error, setError] = useState(null);
  const taRef = useRef(null);

  useEffect(() => {
    if (QUESTIONS[step]?.type === "text") taRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (!analyzing) return;
    const t = setInterval(() => setAnalyzeIdx((i) => (i + 1) % ANALYZING.length), 1100);
    return () => clearInterval(t);
  }, [analyzing]);

  const current = QUESTIONS[step];
  const total = QUESTIONS.length;
  const progress = ((step + (answers[current.key].trim() ? 1 : 0)) / total) * 100;

  const next = () => {
    if (!answers[current.key].trim()) return;
    if (step < total - 1) setStep((s) => s + 1);
    else submit();
  };

  const prev = () => setStep((s) => Math.max(0, s - 1));

  const submit = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const payload = { ...answers, session_id: getSessionId() };
      const { data } = await api.post("/compass/generate", payload, { timeout: 120000 });
      const minHold = new Promise((r) => setTimeout(r, 6500));
      await minHold;
      navigate(`/compass/${data.id}`);
    } catch (e) {
      setError("Something went quiet. Try again in a moment.");
      setAnalyzing(false);
    }
  };

  const onKeyDown = (e) => {
    if (current.type !== "text") return;
    if ((e.key === "Enter" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "Enter" && !e.shiftKey && e.target.value.trim())) {
      e.preventDefault();
      next();
    }
  };

  const selectMCQ = (val) => {
    setAnswers((a) => ({ ...a, [current.key]: val }));
    // Auto-advance after a beat
    setTimeout(() => {
      if (step < total - 1) setStep((s) => s + 1);
      else submit();
    }, 380);
  };

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      {/* progress hairline */}
      <div className="fixed top-16 left-0 right-0 h-px bg-white/5 z-40">
        <motion.div
          className="h-px bg-gold"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* analyze overlay */}
      <AnimatePresence>
        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink-950 z-50 flex flex-col items-center justify-center px-6"
          >
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] glow-gold blur-3xl opacity-50" />
            </div>
            <div className="relative text-center">
              <div className="relative mx-auto w-28 h-28 mb-12">
                <span className="absolute inset-0 rounded-full border border-paper/20 animate-slow-pulse" />
                <span className="absolute inset-3 rounded-full border border-gold/40" />
                <span className="absolute inset-8 rounded-full bg-gold/20 blur-md" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gold" />
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-transparent border-t-gold/60"
                />
              </div>
              <div className="eyebrow mb-6">Compass · reading</div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={analyzeIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="font-editorial text-3xl md:text-4xl"
                >
                  {ANALYZING[analyzeIdx]}
                </motion.div>
              </AnimatePresence>
              <p className="mt-10 text-sm text-paper-muted font-editorial italic max-w-md mx-auto">
                "Imagine if your past self could help your future self."
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question */}
      <main className="relative min-h-screen flex items-center pt-20">
        <div className="max-w-4xl mx-auto px-6 md:px-12 w-full">
          <div className="flex items-center justify-between mb-12">
            <div className="font-mono text-xs tracking-[0.32em] uppercase text-paper-dim">
              <span className="num text-paper">{String(step + 1).padStart(2, "0")}</span>
              <span className="text-paper-dim"> / {String(total).padStart(2, "0")}</span>
            </div>
            <Link to="/" className="text-xs text-paper-muted hover:text-paper transition-colors">
              ← exit
            </Link>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="eyebrow mb-6">{current.eyebrow}</div>
              <h1 className="font-editorial text-4xl md:text-6xl leading-[1.05] tracking-tight text-balance">
                {current.title}
              </h1>
              <p className="mt-5 text-paper-muted text-lg max-w-2xl">{current.sub}</p>

              {/* Text input */}
              {current.type === "text" && (
                <>
                  <textarea
                    ref={taRef}
                    data-testid={`q-input-${step}`}
                    value={answers[current.key]}
                    onChange={(e) =>
                      setAnswers((a) => ({ ...a, [current.key]: e.target.value }))
                    }
                    onKeyDown={onKeyDown}
                    rows={4}
                    placeholder={current.placeholder}
                    className="mt-10 w-full bg-transparent border-0 border-b border-white/15 focus:border-gold outline-none font-editorial text-2xl md:text-3xl leading-snug text-paper placeholder:text-paper-dim/60 placeholder:italic transition-colors resize-none py-4"
                  />

                  <div className="mt-10 flex items-center gap-4">
                    {step > 0 && (
                      <button onClick={prev} data-testid="q-back-btn" className="btn-ghost">
                        ← Back
                      </button>
                    )}
                    <button
                      onClick={next}
                      disabled={!answers[current.key].trim()}
                      data-testid="q-next-btn"
                      className={`btn-solid ${
                        !answers[current.key].trim() ? "opacity-40 cursor-not-allowed" : ""
                      }`}
                    >
                      Continue →
                    </button>
                    <span className="text-xs text-paper-dim font-mono tracking-widest">
                      ↵ to continue
                    </span>
                  </div>
                </>
              )}

              {/* MCQ */}
              {current.type === "mcq" && (
                <>
                  <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {current.options.map((opt, i) => {
                      const selected = answers[current.key] === opt;
                      return (
                        <button
                          key={opt}
                          data-testid={`q-mcq-${step}-${i}`}
                          onClick={() => selectMCQ(opt)}
                          className={`group text-left p-6 rounded-xl border transition-all duration-300 ${
                            selected
                              ? "border-gold bg-gold/10 text-paper"
                              : "border-white/10 bg-ink-900/40 hover:border-paper/40 hover:bg-ink-900/70 text-paper"
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <span
                              className={`mt-1 inline-flex shrink-0 items-center justify-center w-6 h-6 rounded-full border text-[10px] font-mono ${
                                selected
                                  ? "border-gold bg-gold text-ink-950"
                                  : "border-white/20 text-paper-dim"
                              }`}
                            >
                              {String.fromCharCode(65 + i)}
                            </span>
                            <span className="font-editorial text-2xl leading-snug">{opt}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-10 flex items-center gap-4">
                    {step > 0 && (
                      <button onClick={prev} data-testid="q-back-btn" className="btn-ghost">
                        ← Back
                      </button>
                    )}
                    <span className="text-xs text-paper-dim font-mono tracking-widest">
                      tap to choose · auto-advances
                    </span>
                  </div>
                </>
              )}

              {error && (
                <p data-testid="generate-error" className="mt-6 text-sm text-paper-muted">
                  {error}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
