"use client";

import { useEffect, useRef } from "react";

const textClass =
  "w-max whitespace-nowrap font-display text-[36vw] font-extrabold leading-[0.78] tracking-[-0.06em]";

/**
 * Full-width outlined wordmark.
 * - A soft spotlight follows the cursor and lights up the letters near it.
 * - Hovering a single letter fills it with colour, rising from the bottom like water.
 */
export function FooterWordmark({ text, whole = false }: { text: string; whole?: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLParagraphElement>(null);
  const spotRef = useRef<HTMLParagraphElement>(null);

  // Scale the font so the word fills the full width at any screen size.
  useEffect(() => {
    const box = boxRef.current;
    const base = baseRef.current;
    const spot = spotRef.current;
    if (!box || !base || !spot) return;
    const fit = () => {
      base.style.fontSize = "100px";
      const size = `${Math.floor((100 * box.clientWidth) / base.offsetWidth) - 0.5}px`;
      base.style.fontSize = size;
      spot.style.fontSize = size;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = boxRef.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    box.style.setProperty("--mx", `${e.clientX - r.left}px`);
    box.style.setProperty("--my", `${e.clientY - r.top}px`);
    box.style.setProperty("--spot", "1");
  };
  const onLeave = () => boxRef.current?.style.setProperty("--spot", "0");

  // Arabic letters join, so an Arabic word is treated as a single piece.
  const letters = whole ? [text] : [...text];
  const lineClass = whole ? "leading-[1.25]! tracking-normal!" : "";

  return (
    <div
      aria-hidden
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      dir="ltr"
      className="relative w-full select-none overflow-x-clip px-3 pt-14 sm:px-5"
    >
      <div ref={boxRef} className="relative">
        {/* Base: outlined letters, each fills with colour on hover */}
        <p ref={baseRef} className={`${textClass} ${lineClass}`}>
          {letters.map((ch, i) => (
            <span key={i} className="group relative inline-block cursor-default">
              <span
                className={
                  whole
                    ? // Joined Arabic letters show seams when outlined, so they get a soft solid fill instead.
                      "text-brand-100 transition-colors duration-500 group-hover:text-brand-200"
                    : "text-transparent [-webkit-text-stroke:1.5px_var(--color-brand-300)] transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:var(--color-brand-600)]"
                }
              >
                {ch}
              </span>
              <span className="pointer-events-none absolute -inset-x-[0.15em] -inset-y-[0.25em] px-[0.15em] py-[0.25em] bg-gradient-to-t from-brand-700 via-brand-500 to-gold-400 bg-clip-text text-transparent transition-[clip-path] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0_0_0_0)]">
                {ch}
              </span>
            </span>
          ))}
        </p>

        {/* Spotlight: identical text on top, coloured only near the cursor */}
        <p
          ref={spotRef}
          className={`${textClass} ${lineClass} pointer-events-none absolute -left-[0.15em] -top-[0.25em] px-[0.15em] py-[0.25em] bg-clip-text text-transparent transition-opacity duration-500`}
          style={{
            backgroundImage:
              "radial-gradient(circle min(28vw,400px) at calc(var(--mx,50%) + 0.15em) calc(var(--my,50%) + 0.25em), rgba(231,183,70,0.95) 0%, rgba(35,129,194,0.85) 40%, rgba(13,85,145,0.25) 65%, transparent 80%)",
            opacity: "var(--spot,0)",
          }}
        >
          {letters.map((ch, i) => (
            <span key={i} className="relative inline-block">
              {ch}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
