import { motion } from "framer-motion";

const YEARS = [
  {
    year: "2023",
    chapter: "the apprentice",
    events: [
      "Rejected from 4 internships.",
      "Began learning Python — alone, late nights.",
      "Built his first AI project.",
    ],
    note: "The year nothing seemed to work, and the year everything began.",
  },
  {
    year: "2024",
    chapter: "the lab",
    events: [
      "Joined a research lab.",
      "Published his first technical article.",
      "Won a regional hackathon.",
    ],
    note: "He stopped applying. He started building, and the world quietly noticed.",
  },
  {
    year: "2025",
    chapter: "the team",
    events: [
      "Led a student team for the first time.",
      "Built a startup prototype.",
      "Received his first research grant.",
    ],
    note: "Leadership arrived not as a title, but as a habit.",
  },
  {
    year: "2026",
    chapter: "the company",
    events: [
      "Published a workshop paper.",
      "Accepted into an accelerator.",
      "Launched his startup.",
    ],
    note: "The compounding made itself visible.",
  },
];

export default function GuestJourney() {
  return (
    <div id="aarav-timeline" className="relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12 mt-8">
        {/* Subject header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 md:grid-cols-12 gap-10 items-end mb-20"
        >
          <div className="md:col-span-4">
            <div
              className="aspect-[4/5] w-full rounded-2xl bg-cover bg-center border border-white/10"
              style={{
                backgroundImage:
                  "url('https://images.pexels.com/photos/26569078/pexels-photo-26569078.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940')",
              }}
            />
          </div>
          <div className="md:col-span-8">
            <div className="eyebrow mb-6">Case study · 001</div>
            <h3 className="font-editorial text-5xl md:text-6xl leading-[1] tracking-tight">
              Aarav Patel
            </h3>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl">
              {[
                { l: "Age", v: "21" },
                { l: "Pursuit", v: "AI · Research" },
                { l: "Building", v: "A company" },
                { l: "Years tracked", v: "4" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-[10px] tracking-widest uppercase text-paper-dim">{s.l}</div>
                  <div className="num text-xl text-paper mt-1">{s.v}</div>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-xl text-paper-muted leading-relaxed">
              Four years of decisions — captured in real time, read in retrospect.
              This is not a résumé. It is the shape his life made when no one was looking.
            </p>
          </div>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
          <div className="space-y-24">
            {YEARS.map((y, i) => (
              <motion.div
                key={y.year}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.9, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`relative grid grid-cols-1 md:grid-cols-2 gap-12 ${
                  i % 2 ? "md:[&>*:first-child]:order-2" : ""
                }`}
              >
                {/* dot */}
                <span className="absolute left-3 md:left-1/2 -translate-x-1/2 top-2 w-3 h-3 rounded-full bg-gold shadow-[0_0_24px_rgba(201,168,106,0.6)]" />

                <div className={`pl-10 md:pl-0 ${i % 2 ? "md:text-right md:pr-16" : "md:pl-16"}`}>
                  <div className="num text-5xl md:text-6xl text-paper">{y.year}</div>
                  <div className="eyebrow mt-2">{y.chapter}</div>
                  <p className="mt-6 font-editorial italic text-xl text-paper-muted max-w-md md:inline-block">
                    {y.note}
                  </p>
                </div>

                <div className={`pl-10 md:pl-0 ${i % 2 ? "md:pl-16" : "md:pr-16 md:text-right"}`}>
                  <ul className="space-y-4">
                    {y.events.map((e) => (
                      <li
                        key={e}
                        className={`text-paper text-lg leading-snug ${
                          i % 2 ? "md:justify-start" : "md:justify-end"
                        } flex gap-3 ${i % 2 ? "" : "md:flex-row-reverse"}`}
                      >
                        <span className="mt-3 w-3 h-px bg-gold/70 shrink-0" />
                        <span className="max-w-md">{e}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
