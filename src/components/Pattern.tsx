// Eight-point star (Rub el Hizb style) geometric pattern, drawn in currentColor.
export function Pattern({ className = "" }: { className?: string }) {
  const rings = [300, 240, 180, 120, 60];
  return (
    <svg viewBox="-320 -320 640 640" className={className} aria-hidden fill="none">
      {rings.map((r) => (
        <g key={r} stroke="currentColor" strokeWidth={r > 200 ? 3 : 2}>
          <rect x={-r * 0.7} y={-r * 0.7} width={r * 1.4} height={r * 1.4} />
          <rect
            x={-r * 0.7}
            y={-r * 0.7}
            width={r * 1.4}
            height={r * 1.4}
            transform="rotate(45)"
          />
          <circle r={r * 0.99} />
        </g>
      ))}
    </svg>
  );
}
