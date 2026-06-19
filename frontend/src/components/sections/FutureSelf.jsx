import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";

export default function FutureSelf() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const blur = useTransform(scrollYProgress, [0, 0.35, 0.6, 1], [12, 0, 0, 6]);
  const blurFilter = useTransform(blur, (b) => `blur(${b}px)`);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.8, 1], [0.2, 1, 1, 0.6]);

  return (
    <section
      ref={ref}
      data-testid="future-self"
      className="relative py-40 md:py-56 overflow-hidden bg-ink-950"
    >
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] glow-gold blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute inset-0 opacity-20 pointer-events-none"
           style={{
             backgroundImage: "radial-gradient(circle at 50% 30%, rgba(79,209,255,0.12), transparent 60%)",
           }}
      />
      <div className="relative max-w-5xl mx-auto px-6 md:px-12 text-center">
        <div className="eyebrow mb-10 inline-block">A letter</div>
        <h2 className="font-editorial text-4xl md:text-6xl leading-[1] tracking-tight">
          A letter from <em className="font-italic-editorial text-gold">your future self.</em>
        </h2>

        <motion.div
          style={{ filter: blurFilter, opacity }}
          className="mt-16 font-editorial text-[26px] md:text-[34px] leading-[1.35] text-paper text-balance text-left md:text-center max-w-3xl mx-auto"
        >
          <p>
            You don't believe me yet. That's alright. The thing you are quietly carrying — the one
            you haven't told anyone about — you set it down in the spring.
          </p>
          <p className="mt-8">
            You were never lazy. You were collecting. You will look at this year and find a
            shape you missed, and the shape will look like courage.
          </p>
          <p className="mt-8 text-paper-muted italic">
            Trust the rhythm you already have.
          </p>
          <p className="mt-10 text-base font-mono tracking-widest uppercase text-paper-dim not-italic">
            — you, later
          </p>
        </motion.div>

        <div className="mt-20 flex flex-col items-center gap-6">
          <p className="font-editorial italic text-xl text-paper-muted max-w-xl">
            "You are already becoming someone. The question is whether you can see who."
          </p>
          <Link to="/generate" data-testid="future-self-cta" className="btn-solid">
            Read the letter written for you →
          </Link>
        </div>
      </div>
    </section>
  );
}
