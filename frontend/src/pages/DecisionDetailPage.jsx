import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Nav from "@/components/Nav";
import { api } from "@/lib/api";

const QUALITY = [
  { v: "negative", label: "It didn't go well" },
  { v: "mixed", label: "Mixed" },
  { v: "positive", label: "It worked" },
];

function fmt(iso) {
  if (!iso) return "—";
  try { return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
  catch { return iso; }
}

export default function DecisionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [error, setError] = useState(null);

  // reflect form
  const [outcome, setOutcome] = useState("");
  const [quality, setQuality] = useState("mixed");
  const [lessons, setLessons] = useState(["", ""]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api.get(`/decisions/${id}`)
      .then((r) => alive && setD(r.data))
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, [id]);

  const saveReflection = async (e) => {
    e?.preventDefault?.();
    if (!outcome.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.patch(`/decisions/${id}`, {
        actual_outcome: outcome.trim(),
        outcome_quality: quality,
        lessons: lessons.map((s) => s.trim()).filter(Boolean),
      });
      setD(data);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this decision? It won't return.")) return;
    try {
      await api.delete(`/decisions/${id}`);
      navigate("/decisions");
    } catch {
      setError(true);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-ink-950 text-paper flex items-center justify-center">
        <Nav />
        <div className="text-center">
          <p className="font-editorial text-3xl">This decision could not be found.</p>
          <Link to="/decisions" className="btn-solid inline-block mt-8">
            Back to your journal
          </Link>
        </div>
      </div>
    );
  }
  if (!d) {
    return (
      <div className="min-h-screen bg-ink-950 text-paper flex items-center justify-center">
        <Nav />
        <div className="eyebrow animate-slow-pulse">opening…</div>
      </div>
    );
  }

  const reflected = !!d.reflected_at;

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      <section className="pt-32 pb-12 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between mb-8">
            <Link to="/decisions" className="text-xs text-paper-muted hover:text-paper">
              ← back to journal
            </Link>
            <span className="eyebrow">Decision · {d.id.slice(0, 6)}</span>
          </div>
          <div className="eyebrow mb-4">{d.category} · {fmt(d.decided_at)}</div>
          <h1 data-testid="detail-title" className="font-editorial text-4xl md:text-6xl leading-[1] tracking-tight">
            {d.title}
          </h1>
          {d.context && (
            <p className="mt-8 text-lg text-paper-muted max-w-2xl leading-relaxed">
              {d.context}
            </p>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-5xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7 space-y-8"
          >
            {d.alternatives?.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-ink-900/50 p-8">
                <div className="eyebrow mb-4">Alternatives considered</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {d.alternatives.map((a, i) => (
                    <div key={i} className="p-4 rounded-lg border border-white/10 bg-ink-950 text-paper-muted">
                      <span className="text-sm">{a}</span>
                    </div>
                  ))}
                  <div className="p-4 rounded-lg border border-gold/50 bg-gold/5 text-paper">
                    <span className="text-sm">{d.title}</span>
                    <div className="mt-2 text-[10px] font-mono tracking-widest uppercase text-gold">— chosen</div>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-ink-900/50 p-6">
                <div className="eyebrow mb-2">Expected outcome</div>
                <p className="text-paper">{d.expected_outcome || "—"}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-ink-900/50 p-6">
                <div className="eyebrow mb-2">Actual outcome</div>
                {reflected ? (
                  <p data-testid="detail-actual" className="text-paper">{d.actual_outcome}</p>
                ) : (
                  <p className="text-paper-muted italic">Waiting to be written.</p>
                )}
              </div>
            </div>

            {reflected && d.lessons?.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-ink-900/50 p-8">
                <div className="eyebrow mb-4">Lessons</div>
                <ul className="space-y-3">
                  {d.lessons.map((l, i) => (
                    <li key={i} className="flex gap-3 items-start font-editorial text-2xl leading-snug">
                      <span className="mt-3 w-2 h-px bg-gold shrink-0" />
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!reflected && (
              <form
                onSubmit={saveReflection}
                data-testid="reflect-form"
                className="rounded-xl border border-gold/20 bg-gold/[0.03] p-8"
              >
                <div className="eyebrow mb-4">Reflect — when the outcome arrives</div>
                <p className="text-paper-muted mb-6 text-sm">
                  No need to do this today. Return whenever the answer becomes clear.
                </p>

                <label className="eyebrow">What actually happened?</label>
                <textarea
                  data-testid="reflect-outcome"
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  rows={3}
                  placeholder="The outcome was…"
                  className="mt-2 w-full bg-transparent border-0 border-b border-white/15 focus:border-gold outline-none text-paper text-lg placeholder:text-paper-dim/60 placeholder:italic py-3 resize-none transition-colors"
                />

                <div className="mt-6">
                  <label className="eyebrow">In short — how did it go?</label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {QUALITY.map((q) => (
                      <button
                        key={q.v}
                        type="button"
                        data-testid={`reflect-q-${q.v}`}
                        onClick={() => setQuality(q.v)}
                        className={`px-4 py-2 rounded-full border text-sm transition-colors ${
                          quality === q.v
                            ? "border-gold text-gold bg-gold/5"
                            : "border-white/10 text-paper-muted hover:border-white/30"
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <label className="eyebrow">Lessons worth keeping</label>
                  <div className="mt-3 space-y-3">
                    {lessons.map((l, i) => (
                      <input
                        key={i}
                        data-testid={`reflect-lesson-${i}`}
                        value={l}
                        onChange={(e) =>
                          setLessons((arr) => arr.map((x, idx) => (idx === i ? e.target.value : x)))
                        }
                        placeholder={`Lesson ${i + 1}`}
                        className="w-full bg-transparent border-0 border-b border-white/15 focus:border-gold outline-none text-paper py-3 placeholder:text-paper-dim/60 placeholder:italic transition-colors"
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setLessons((arr) => [...arr, ""])}
                      className="text-xs text-paper-muted hover:text-gold"
                    >
                      + add another
                    </button>
                  </div>
                </div>

                <div className="mt-8 flex items-center gap-4">
                  <button
                    type="submit"
                    data-testid="reflect-save"
                    disabled={!outcome.trim() || busy}
                    className={`btn-solid ${
                      !outcome.trim() || busy ? "opacity-40 cursor-not-allowed" : ""
                    }`}
                  >
                    {busy ? "Saving…" : "Save reflection"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>

          {/* Sidebar context */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5 space-y-6"
          >
            <div className="rounded-xl border border-white/10 bg-ink-900/50 p-8">
              <div className="eyebrow mb-6">Decision context</div>
              <dl className="grid grid-cols-2 gap-y-5 gap-x-6 text-sm">
                {[
                  ["Decided", fmt(d.decided_at)],
                  ["Stakes", d.stakes],
                  ["Reversibility", d.reversibility],
                  ["Category", d.category],
                  ["Confidence", `${d.confidence}%`],
                  ["Status", reflected ? "Reflected" : "Open"],
                  ...(reflected ? [["Reflected", fmt(d.reflected_at)]] : []),
                  ...(reflected ? [["Outcome", d.outcome_quality]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col">
                    <dt className="text-[10px] tracking-widest uppercase text-paper-dim">{k}</dt>
                    <dd className="num text-paper mt-1 capitalize">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-white/10 bg-ink-900/50 p-8">
              <p className="font-editorial italic text-lg text-paper-muted">
                "Most people repeat mistakes. Not because they are careless. Because they forget."
              </p>
            </div>

            <button
              data-testid="detail-delete"
              onClick={remove}
              className="text-xs text-paper-dim hover:text-paper transition-colors"
            >
              Delete this decision
            </button>
          </motion.aside>
        </div>
      </section>
    </div>
  );
}
