import { useEffect, useRef } from "react";

/**
 * A subtle constellation of decision nodes. Lines fade in as nodes drift.
 * Pure canvas — premium, low-cost, no third-party dependency.
 */
export default function DecisionNetwork({ density = 64, color = "#4FD1FF", accent = "#C9A86A" }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
    let h = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);
    ctx.scale(1, 1);

    const nodes = Array.from({ length: density }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      r: Math.random() * 1.4 + 0.4,
      gold: Math.random() < 0.08,
    }));

    const onResize = () => {
      w = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    };
    window.addEventListener("resize", onResize);

    const linkDistance = 160 * window.devicePixelRatio;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // nodes
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        ctx.beginPath();
        ctx.fillStyle = n.gold ? accent : color;
        ctx.globalAlpha = n.gold ? 0.85 : 0.55;
        ctx.arc(n.x, n.y, n.r * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
      }

      // connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < linkDistance) {
            const alpha = (1 - d / linkDistance) * 0.18;
            ctx.strokeStyle = a.gold || b.gold ? accent : color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 0.6 * window.devicePixelRatio;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, [density, color, accent]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      data-testid="decision-network"
    />
  );
}
