import Image from "next/image";
import logo from "../../public/logo.png";

// Hafsa Foundation logo (transparent PNG made from assets/ngo-logo.jpeg).
// It sits next to the written name, so screen readers skip it.
export function Logo({ className = "" }: { className?: string }) {
  return <Image src={logo} alt="" aria-hidden sizes="96px" priority className={`rounded-full object-contain ${className}`} />;
}
