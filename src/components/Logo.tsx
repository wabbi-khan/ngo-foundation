// Placeholder mark: a crescent cradling a water drop / flame of hope.
// Swap for your real logo (e.g. an <Image src="/logo.svg" />) when ready.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d8a58" />
          <stop offset="1" stopColor="#08452d" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#logo-g)" />
      <path
        d="M27.5 27.8A10 10 0 1 1 20.6 10a8 8 0 1 0 6.9 17.8Z"
        fill="#fbf8f1"
        opacity="0.95"
      />
      <path d="M24.5 13.5c1.8 2.4 2.8 4.1 2.8 5.5a2.8 2.8 0 0 1-5.6 0c0-1.4 1-3.1 2.8-5.5Z" fill="#e7b746" />
    </svg>
  );
}
