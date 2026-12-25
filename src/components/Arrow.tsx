import { ArrowRight } from "lucide-react";

/** "Forward" arrow: points right in English and left in Arabic, and nudges forward on group hover. */
export function Arrow({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <ArrowRight
      size={size}
      aria-hidden
      className={`shrink-0 transition-transform rtl:-scale-x-100 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 ${className}`}
    />
  );
}
