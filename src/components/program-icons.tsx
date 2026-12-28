// Icons for program detail rows (shared by the admin editor and the public program cards).
import {
  CalendarDays,
  CheckCircle2,
  Droplet,
  Heart,
  Home,
  MapPin,
  Ruler,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import type { DetailIcon as DetailIconKey } from "@/lib/programs-shared";

const map: Record<DetailIconKey, typeof Droplet> = {
  droplet: Droplet,
  zap: Zap,
  wrench: Wrench,
  users: Users,
  home: Home,
  heart: Heart,
  map: MapPin,
  calendar: CalendarDays,
  ruler: Ruler,
  check: CheckCircle2,
};

/** Names shown in the admin icon picker. */
export const detailIconNames: Record<DetailIconKey, string> = {
  droplet: "Water",
  zap: "Electric / power",
  wrench: "Pump / tools",
  users: "People",
  home: "Homes / families",
  heart: "Care",
  map: "Location",
  calendar: "Duration / date",
  ruler: "Size / depth",
  check: "Tick",
};

export function DetailIcon({ icon, size = 18, className }: { icon: DetailIconKey; size?: number; className?: string }) {
  const Icon = map[icon] ?? CheckCircle2;
  return <Icon size={size} aria-hidden className={className} />;
}
