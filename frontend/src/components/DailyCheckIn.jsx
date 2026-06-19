import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { getSessionId } from "@/lib/session";
import { useAuth } from "@/lib/auth";

const DISMISS_KEY = "compass_checkin_dismissed_at";
const DISMISS_HOURS = 4; // re-prompt later in the same day if they snooze

function dismissedRecently() {
  try {
    const t = window.localStorage.getItem(DISMISS_KEY);
    if (!t) return false;
    const last = new Date(t).getTime();
    return Date.now() - last < DISMISS_HOURS * 3600 * 1000;
  } catch { return false; }
}

function markDismissed() {
  try { window.localStorage.setItem(DISMISS_KEY, new Date().toISOString()); } catch { /* ignore */ }
}

/**
 * Daily check-in. Shown only for authenticated users who haven't checked in today
 * and haven't snoozed in the last few hours. Includes a Skip option.
 */
export default function DailyCheckIn() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    if (dismissedRecently()) return;
    let alive = true;
    (async () => {
      try {
        const sid = getSessionId();
        const [todayRes, qRes] = await Promise.all([
          api.get("/checkins/today", { params: { session_id: sid } }),
          api.get("/checkins/questions"),
        ]);
        if (!alive) return;
        if (todayRes.data.completed) return;
        setQuestions(qRes.data.questions || []);
        // Tiny delay so it feels considered, not pushy
        setTimeout(() => alive && setOpen(true), 1200);
      } catch { /* fail-quiet — the modal just won't appear */ }
    })();
    return () => { alive = false; };
  }, [user, loading]);

  if (loading || !user || !open) return null;
  const q = questions[step];

  const close = (skip = false) => {
    markDismissed();
    if (skip && questions.length) {
      // record a skipped entry so we don't ask again today
      api.post("/checkins", {
        session_id: getSessionId(),
        answers: {},
        skipped: true,
      }).catch(() => {});
    }
    setOpen(false);
  };

  const onChoose = (val) => {
    setAnswers((a) => ({ ...a, [q.key]: val }));
    setTimeout(() => advance({ ...answers, [q.key]: val }), 320);
  };

  const advance = async (latest) => {
    if (step < questions.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    await submit(latest);
  };

  const submit = async (latest) => {
    setSubmitting(true);
    try {
      await api.post("/checkins", {
        session_id: getSessionId(),
        answers: latest,
        skipped: false,
      });
      setDone(true);
      markDismissed();
      setTimeout(() => setOpen(false), 1500);
    } catch {
      setSubmitting(false);
    }
  };

  const firstName = (user.name || user.email || "you").split(" ")[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="checkin-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[60] flex items-center justify-center px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 bg-ink-950/85 backdrop-blur-md"
            onClick={() => close(true)}
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-ink-900/95 shadow-2xl overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-[40vw] h-[40vw] glow-gold blur-3xl opacity-30 pointer-events-none" />
            <div className="relative p-8 md:p-12">
              {done ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="text-center py-10"
                >
                  <div className="eyebrow mb-4">noted</div>
                  <p className="font-editorial text-3xl text-paper">
                    Tucked into your map. <em className="font-italic-editorial text-gold">Thank you.</em>
                  </p>
                </motion.div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-6 mb-8">
                    <div>
                      <div className="eyebrow mb-3">welcome back, {firstName.toLowerCase()}</div>
                      <h3 className="font-editorial text-3xl md:text-4xl leading-tight text-balance">
                        A short check-in. <em className="font-italic-editorial text-gold">Two minutes.</em>
                      </h3>
                    </div>
                    <button
                      data-testid="checkin-skip"
                      onClick={() => close(true)}
                      className="text-xs font-mono tracking-widest uppercase text-paper-muted hover:text-paper transition-colors"
                    >
                      Skip ×
                    </button>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center gap-2 mb-6">
                      {questions.map((_, i) => (
                        <span
                          key={i}
                          className={`h-px transition-all duration-500 ${
                            i === step ? "w-10 bg-gold" : i < step ? "w-6 bg-paper/40" : "w-6 bg-white/10"
                          }`}
                        />
                      ))}
                      <span className="ml-3 num text-xs text-paper-dim">
                        {String(step + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={q.key}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="eyebrow mb-3">{q.eyebrow}</div>
                        <p className="font-editorial text-2xl md:text-3xl leading-snug text-paper">
                          {q.question}
                        </p>

                        {q.type === "mcq" && (
                          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {q.options.map((opt, i) => {
                              const selected = answers[q.key] === opt;
                              return (
                                <button
                                  key={opt}
                                  data-testid={`checkin-opt-${step}-${i}`}
                                  onClick={() => onChoose(opt)}
                                  className={`text-left p-4 rounded-lg border text-paper transition-all ${
                                    selected
                                      ? "border-gold bg-gold/10"
                                      : "border-white/10 bg-ink-950 hover:border-paper/40"
                                  }`}
                                >
                                  <span className="font-editorial text-lg">{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {q.type === "text" && (
                          <>
                            <textarea
                              data-testid={`checkin-text-${step}`}
                              value={answers[q.key] || ""}
                              onChange={(e) =>
                                setAnswers((a) => ({ ...a, [q.key]: e.target.value }))
                              }
                              rows={3}
                              placeholder={q.placeholder}
                              className="mt-6 w-full bg-transparent border-0 border-b border-white/15 focus:border-gold outline-none font-editorial text-xl md:text-2xl text-paper placeholder:text-paper-dim/60 placeholder:italic py-3 resize-none transition-colors"
                            />
                            <div className="mt-6 flex items-center gap-3">
                              <button
                                data-testid="checkin-submit"
                                disabled={submitting}
                                onClick={() => advance(answers)}
                                className={`btn-solid ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}
                              >
                                {submitting ? "Saving…" : "Save & close"}
                              </button>
                              <button
                                data-testid="checkin-skip-inline"
                                onClick={() => close(true)}
                                className="text-xs font-mono tracking-widest uppercase text-paper-muted hover:text-paper transition-colors"
                              >
                                Skip
                              </button>
                            </div>
                          </>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
