import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Droplets,
  FileCheck,
  HeartHandshake,
  Landmark,
  MapPin,
  Phone,
  School,
  ShieldCheck,
  Sparkles,
  Users,
  Stethoscope,
  Wheat,
} from "lucide-react";
import {
  features,
  programs,
  regions,
  site,
  stats,
  whatsappLink,
  type ProgramIcon,
} from "@/lib/site";
import { Counter, Reveal, Stagger, StaggerItem } from "./motion";
import {
  DoodleArrow,
  DrawnCircle,
  FloatingShapes,
  Highlight,
  Particles,
} from "./effects";
import { Pattern } from "./Pattern";

const programIcons: Record<ProgramIcon, typeof Droplets> = {
  droplets: Droplets,
  landmark: Landmark,
  school: School,
  stethoscope: Stethoscope,
  wheat: Wheat,
  heart: HeartHandshake,
};

const statIcons = [Droplets, Landmark, School, Users];

const featureIcons = {
  shield: ShieldCheck,
  camera: Camera,
  file: FileCheck,
  badge: BadgeCheck,
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
      <span className="h-px w-8 bg-brand-400" />
      {children}
    </p>
  );
}

/* ───────────────────────── Regions marquee ───────────────────────── */
export function RegionsMarquee() {
  const items = [...regions, ...regions];
  return (
    <section
      aria-label="Where we work"
      className="border-y border-ink/5 bg-white/60 py-5"
    >
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
          {items.map((r, i) => (
            <li
              key={i}
              aria-hidden={i >= regions.length}
              className="flex items-center gap-3 whitespace-nowrap font-display text-xl text-ink/60"
            >
              <MapPin size={18} className="text-brand-500" />
              {r}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Stats ───────────────────────── */
export function Stats() {
  return (
    <section aria-label="Our impact" className="relative py-20 sm:py-24">
      <FloatingShapes set="stats" />
      <Stagger className="relative mx-auto grid max-w-6xl grid-cols-2 gap-4 px-5 lg:grid-cols-4">
        {stats.map((s, i) => {
          const Icon = statIcons[i % statIcons.length];
          return (
            <StaggerItem key={s.label}>
              <div
                className={`group h-full rounded-3xl p-7 transition-transform duration-500 hover:-translate-y-1 ${
                  i === 0
                    ? "bg-brand-700 text-white"
                    : "bg-white ring-1 ring-ink/5 shadow-[0_10px_40px_-20px_rgba(16,35,26,0.25)]"
                }`}
              >
                <span
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:animate-wiggle ${
                    i === 0
                      ? "bg-white/10 text-gold-300"
                      : "bg-brand-50 text-brand-600"
                  }`}
                >
                  <Icon size={22} />
                </span>
                <p
                  className={`font-display text-4xl font-semibold tracking-tight sm:text-5xl ${
                    i === 0 ? "text-gold-300" : "text-brand-700"
                  }`}
                >
                  <Counter value={s.value} suffix={s.suffix} />
                </p>
                <p
                  className={`mt-2 text-sm ${i === 0 ? "text-white/80" : "text-muted"}`}
                >
                  {s.label}
                </p>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

/* ───────────────────────── About ───────────────────────── */
export function About() {
  return (
    <section id="about" className="relative py-20 sm:py-28">
      <FloatingShapes set="about" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-2">
        <Reveal x={-30} y={0} className="relative">
          <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-600 to-brand-900 p-10 text-white">
            <Pattern className="absolute -bottom-24 -right-24 h-96 w-96 animate-spin-slow text-white/10" />
            <Sparkles className="text-gold-300" size={32} />
            <blockquote className="relative mt-8 font-serif italic text-2xl leading-snug sm:text-3xl">
              “The best of people are those who are most beneficial to others.”
            </blockquote>
            <p className="relative mt-4 text-sm text-white/70">
              — Hadith (al-Mu‘jam al-Awsat)
            </p>
            <div className="absolute bottom-8 left-10 right-10 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="font-display text-3xl font-semibold text-gold-300">
                  12+
                </p>
                <p className="text-xs text-white/75">Years of service</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="font-display text-3xl font-semibold text-gold-300">
                  60+
                </p>
                <p className="text-xs text-white/75">Districts reached</p>
              </div>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <Eyebrow>About us</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl">
              Your <Highlight>trusted partner</Highlight> for charity work in
              Pakistan
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              {site.name} turns your generosity into projects that last: wells
              that run for decades, mosques that fill every Jummah, and
              classrooms full of children. We plan, build, document and hand
              over each project, so you know your sadaqah reached the right
              people.
            </p>
          </Reveal>
          <Stagger className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              [
                "01",
                "Careful planning",
                "Every site is surveyed for real need.",
              ],
              [
                "02",
                "Quality builds",
                "Durable materials and engineering oversight.",
              ],
              ["03", "Official handover", "Projects handed to the community."],
            ].map(([n, t, d]) => (
              <StaggerItem key={n}>
                <div className="h-full rounded-2xl border border-ink/5 bg-white p-5">
                  <p className="font-display text-sm font-semibold text-gold-500">
                    {n}
                  </p>
                  <p className="mt-2 font-semibold">{t}</p>
                  <p className="mt-1 text-sm text-muted">{d}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Programs ───────────────────────── */
export function Programs() {
  return (
    <section id="programs" className="relative bg-white py-20 sm:py-28">
      <FloatingShapes set="programs" />
      <div className="relative mx-auto max-w-6xl px-5">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <Eyebrow>Our programs</Eyebrow>
            <h2 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Choose the good you want to{" "}
              <Highlight color="bg-brand-200/70">leave behind</Highlight>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-muted">
              Sponsor a complete project in your name or the name of a loved
              one, as sadaqah jariyah that continues long after.
            </p>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => {
            const Icon = programIcons[p.icon];
            return (
              <StaggerItem key={p.title}>
                <article className="group relative h-full overflow-hidden rounded-3xl border border-ink/5 bg-cream p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-200 hover:bg-white hover:shadow-[0_30px_60px_-30px_rgba(8,69,45,0.35)]">
                  <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-100/0 transition-all duration-700 group-hover:scale-150 group-hover:bg-brand-100/60" />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-ink/5 transition-all duration-500 group-hover:rotate-[-8deg] group-hover:bg-brand-600 group-hover:text-white">
                    <Icon size={26} className="group-hover:animate-wiggle" />
                  </span>
                  <h3 className="relative mt-6 font-display text-2xl font-semibold">
                    {p.title}
                  </h3>
                  <p className="relative mt-3 leading-relaxed text-muted">
                    {p.text}
                  </p>
                  <div className="relative mt-6 flex items-center justify-between border-t border-ink/5 pt-5">
                    <p className="text-sm">
                      <span className="text-muted">From </span>
                      <span className="font-semibold text-brand-700">
                        {p.from}
                      </span>
                    </p>
                    <a
                      href={whatsappLink(
                        `Assalam-o-Alaikum! I'm interested in: ${p.title}`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Enquire about ${p.title} on WhatsApp`}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 transition-all duration-300 group-hover:bg-gold-400 group-hover:ring-gold-400"
                    >
                      <ArrowUpRight
                        size={18}
                        className="transition-transform duration-300 group-hover:rotate-45"
                      />
                    </a>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}

/* ───────────────────────── Why us ───────────────────────── */
export function WhyUs() {
  return (
    <section
      aria-labelledby="why-title"
      className="relative overflow-hidden bg-brand-800 py-20 text-white sm:py-28"
    >
      <Pattern className="absolute -left-40 top-10 h-[560px] w-[560px] animate-spin-slow text-white/[0.05]" />
      <Particles count={12} className="bg-gold-300/70" />
      <FloatingShapes set="why" />
      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold-300">
            <span className="h-px w-8 bg-gold-300" />
            Why choose us
          </p>
          <h2
            id="why-title"
            className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
          >
            Complete{" "}
            <span className="font-serif font-medium italic text-gold-300">
              transparency
            </span>
            , from first brick to final handover
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-white/75">
            Our guarantee: specification compliance, full documentation,
            periodic reports and an official handover for every project.
          </p>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3.5 font-semibold text-brand-900 transition-all hover:-translate-y-0.5 hover:bg-gold-300"
          >
            Talk to our team
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>
        </Reveal>

        <Stagger className="grid gap-4 sm:grid-cols-2">
          {features.map((f) => {
            const Icon = featureIcons[f.icon];
            return (
              <StaggerItem key={f.title}>
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition-colors duration-500 hover:bg-white/[0.09]">
                  <Icon className="text-gold-300" size={28} />
                  <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">
                    {f.text}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}

/* ───────────────────────── CTA ───────────────────────── */
export function CallToAction() {
  return (
    <section id="contact" className="py-20 sm:py-28">
      <Reveal className="mx-auto max-w-6xl px-5">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-gold-100 via-cream to-brand-100 px-6 py-16 text-center ring-1 ring-ink/5 sm:px-16">
          <Pattern className="absolute -right-32 -top-32 h-96 w-96 animate-spin-slow text-brand-700/10" />
          <Pattern className="absolute -bottom-32 -left-32 h-96 w-96 animate-spin-slow text-gold-500/15" />
          <FloatingShapes set="cta" />
          <h2 className="relative mx-auto max-w-2xl font-display text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl">
            Start your sadaqah jariyah <DrawnCircle>today</DrawnCircle>
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-lg text-muted">
            Message us on WhatsApp and our team will help you choose a project,
            a location and a budget, then keep you updated until it is complete.
          </p>
          <DoodleArrow className="absolute bottom-16 left-[8%] hidden h-20 w-28 text-brand-500 md:block lg:left-[14%]" />
          <div className="relative mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href="/donate"
              className="group inline-flex items-center gap-2 rounded-full bg-gold-400 px-7 py-4 font-semibold text-brand-900 shadow-xl shadow-gold-400/30 transition-all hover:-translate-y-0.5 hover:bg-gold-300"
            >
              Donate online
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-4 font-semibold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700"
            >
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-ink ring-1 ring-ink/10 transition-all hover:-translate-y-0.5 hover:ring-brand-300"
            >
              <Phone size={18} /> {site.phone}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm0-21.6A11.8 11.8 0 0 0 1.9 18L.2 24l6.2-1.6A11.8 11.8 0 1 0 12 .2Z" />
    </svg>
  );
}
