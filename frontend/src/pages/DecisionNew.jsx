import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Nav from "@/components/Nav";
import { api } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const CATEGORIES = ["Career", "Learning", "Relationships", "Money", "Health", "Identity", "Other"];
const STAKES = [
  { v: "low", label: "Low" },
  { v: "medium", label: "Medium" },
  { v: "high", label: "High" },
];
const REVERSIBILITY = [
  { v: "high", label: "Easily reversed" },
  { v: "medium", label: "Costly to reverse" },
  { v: "low", label: "Irreversible" },
];

export default function DecisionNew() {
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    title: "",
    context: "",
    alternatives: ["", "", ""],
    expected_outcome: "",
    stakes: "medium",
    confidence: 60,
    reversibility: "medium",
    category: "Career",
    decided_at: today,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setAlt = (i, v) =>
    setForm((f) => ({ ...f, alternatives: f.alternatives.map((a, idx) => (idx === i ? v : a)) }));

  const submit = async (e) => {
    e?.preventDefault?.();
    if (!form.title.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const payload = {
        session_id: getSessionId(),
        title: form.title.trim(),
        context: form.context.trim(),
        alternatives: form.alternatives.map((s) => s.trim()).filter(Boolean),
        expected_outcome: form.expected_outcome.trim(),
        stakes: form.stakes,
        confidence: Number(form.confidence),
        reversibility: form.reversibility,
        category: form.category,
        decided_at: new Date(form.decided_at).toISOString(),
      };
      const { data } = await api.post("/decisions", payload);
      navigate(`/decisions/${data.id}`);
    } catch (err) {
      setError("Could not save the decision. Try again in a moment.");
      setBusy(false);
    }
  };

  const inputCls =
    "w-full bg-transparent border-0 border-b border-white/15 focus:border-gold outline-none text-paper placeholder:text-paper-dim/60 placeholder:italic py-3 transition-colors";
  const editorialInputCls =
    inputCls + " font-editorial text-3xl md:text-4xl leading-snug";

  return (
    <div className="min-h-screen bg-ink-950 text-paper">
      <Nav />

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="pt-32 pb-20"
      >
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between mb-10">
            <Link to="/decisions" className="text-xs text-paper-muted hover:text-paper">
              ← back to journal
            </Link>
            <span className="eyebrow">Logging a decision</span>
          </div>

          <h1 className="font-editorial text-4xl md:text-6xl leading-[1] tracking-tight">
            What did you <em className="font-italic-editorial text-gold">decide?</em>
          </h1>

          <form onSubmit={submit} className="mt-12 space-y-14">
            {/* Title */}
            <div>
              <label className="eyebrow">The decision</label>
              <input
                data-testid="dec-title"
                autoFocus
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="I decided to…"
                className={editorialInputCls}
              />
            </div>

            {/* Why */}
            <div>
              <label className="eyebrow">The reason — while it's still warm</label>
              <textarea
                data-testid="dec-context"
                value={form.context}
                onChange={(e) => set("context", e.target.value)}
                rows={3}
                placeholder="I'm doing this because…"
                className={inputCls + " text-lg resize-none mt-2"}
              />
            </div>

            {/* Alternatives */}
            <div>
              <label className="eyebrow">Alternatives considered</label>
              <div className="mt-3 space-y-3">
                {form.alternatives.map((a, i) => (
                  <input
                    key={i}
                    data-testid={`dec-alt-${i}`}
                    value={a}
                    onChange={(e) => setAlt(i, e.target.value)}
                    placeholder={`Alternative ${i + 1}`}
                    className={inputCls}
                  />
                ))}
              </div>
            </div>

            {/* Expected outcome */}
            <div>
              <label className="eyebrow">Expected outcome</label>
              <textarea
                data-testid="dec-expected"
                value={form.expected_outcome}
                onChange={(e) => set("expected_outcome", e.target.value)}
                rows={2}
                placeholder="If this works, it will…"
                className={inputCls + " text-lg resize-none mt-2"}
              />
            </div>

            {/* Stakes / reversibility / category */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <label className="eyebrow">Stakes</label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {STAKES.map((s) => (
                    <button
                      key={s.v}
                      type="button"
                      data-testid={`dec-stakes-${s.v}`}
                      onClick={() => set("stakes", s.v)}
                      className={`px-4 py-2 rounded-full border text-sm transition-colors ${
                        form.stakes === s.v
                          ? "border-gold text-gold bg-gold/5"
                          : "border-white/10 text-paper-muted hover:border-white/30"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="eyebrow">Reversibility</label>
                <div className="mt-3 flex flex-col gap-2">
                  {REVERSIBILITY.map((r) => (
                    <button
                      key={r.v}
                      type="button"
                      data-testid={`dec-rev-${r.v}`}
                      onClick={() => set("reversibility", r.v)}
                      className={`text-left text-sm py-2 ${
                        form.reversibility === r.v ? "text-gold" : "text-paper-muted hover:text-paper"
                      }`}
                    >
                      {form.reversibility === r.v ? "—" : "○"} {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="eyebrow">Category</label>
                <select
                  data-testid="dec-category"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  className="mt-3 w-full bg-ink-900 border border-white/10 rounded-md px-3 py-2 text-paper focus:border-gold outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <label className="eyebrow mt-8 block">Decided on</label>
                <input
                  data-testid="dec-date"
                  type="date"
                  value={form.decided_at}
                  onChange={(e) => set("decided_at", e.target.value)}
                  className="mt-3 w-full bg-ink-900 border border-white/10 rounded-md px-3 py-2 text-paper focus:border-gold outline-none"
                />
              </div>
            </div>

            {/* Confidence slider */}
            <div>
              <div className="flex items-baseline justify-between">
                <label className="eyebrow">Confidence</label>
                <span className="num text-paper text-lg">{form.confidence}%</span>
              </div>
              <input
                data-testid="dec-confidence"
                type="range"
                min="0"
                max="100"
                step="1"
                value={form.confidence}
                onChange={(e) => set("confidence", e.target.value)}
                className="mt-4 w-full accent-gold"
              />
              <p className="text-xs text-paper-dim mt-2">
                Not how sure you should be — how sure you actually are right now.
              </p>
            </div>

            {error && (
              <p data-testid="dec-error" className="text-paper-muted">{error}</p>
            )}

            <div className="pt-6 border-t border-white/5 flex items-center gap-4">
              <Link to="/decisions" className="btn-ghost" data-testid="dec-cancel">
                Cancel
              </Link>
              <button
                type="submit"
                data-testid="dec-save"
                disabled={busy || !form.title.trim()}
                className={`btn-solid ${
                  !form.title.trim() || busy ? "opacity-40 cursor-not-allowed" : ""
                }`}
              >
                {busy ? "Saving…" : "Save decision"}
              </button>
            </div>
          </form>
        </div>
      </motion.section>
    </div>
  );
}
