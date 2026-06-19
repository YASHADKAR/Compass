import { useEffect, useState } from "react";

/**
 * Premium magnetic cursor. Two layers:
 *  - Outer ring: lags slightly, grows on interactive elements
 *  - Inner dot: follows precisely
 * Hides on touch devices.
 */
export default function MagneticCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [ring, setRing] = useState({ x: -100, y: -100 });
  const [hover, setHover] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // skip on touch / small screens
    const isTouch =
      window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;
    setEnabled(true);

    let rafId;
    let mouse = { x: -100, y: -100 };
    let ringPos = { x: -100, y: -100 };

    const onMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY };
      setPos(mouse);
      const t = e.target;
      const interactive =
        t?.closest?.("a, button, [data-magnetic], input, textarea, select");
      setHover(!!interactive);
    };

    const tick = () => {
      ringPos.x += (mouse.x - ringPos.x) * 0.18;
      ringPos.y += (mouse.y - ringPos.y) * 0.18;
      setRing({ x: ringPos.x, y: ringPos.y });
      rafId = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed z-[70] mix-blend-difference transition-[width,height,background] duration-300"
        style={{
          left: ring.x,
          top: ring.y,
          width: hover ? 56 : 28,
          height: hover ? 56 : 28,
          transform: "translate(-50%, -50%)",
          borderRadius: 9999,
          border: `1px solid ${hover ? "#C9A86A" : "rgba(248,247,244,0.6)"}`,
          backgroundColor: hover ? "rgba(201,168,106,0.12)" : "transparent",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed z-[71]"
        style={{
          left: pos.x,
          top: pos.y,
          width: 4,
          height: 4,
          transform: "translate(-50%, -50%)",
          borderRadius: 9999,
          backgroundColor: "#F8F7F4",
        }}
      />
    </>
  );
}
