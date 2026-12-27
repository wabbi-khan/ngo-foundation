import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Clock,
  Heart,
  Mail,
  MapPin,
  Phone,
  Wallet,
} from "lucide-react";
import { getI18n } from "@/i18n/server";
import { donation, navIds, site, whatsappLink } from "@/lib/site";
import { Arrow } from "./Arrow";
import { FloatingShapes, Particles } from "./effects";
import { FooterWordmark } from "./FooterWordmark";
import { Logo } from "./Logo";
import { Pattern } from "./Pattern";

const socials = (waText: string) => [
  {
    label: "Facebook",
    href: site.social.facebook,
    path: "M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z",
  },
  {
    label: "Instagram",
    href: site.social.instagram,
    path: "M12 7.4A4.6 4.6 0 1 0 12 16.6 4.6 4.6 0 0 0 12 7.4zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.9-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.3c-.1-1.5-.4-2.8-1.5-3.8S17.2 3.1 15.7 3c-1.5-.1-6-.1-7.4 0-1.5.1-2.8.4-3.8 1.5S3.1 6.8 3 8.3c-.1 1.5-.1 6 0 7.4.1 1.5.4 2.8 1.5 3.8s2.3 1.4 3.8 1.5c1.5.1 6 .1 7.4 0 1.5-.1 2.8-.4 3.8-1.5s1.4-2.3 1.5-3.8c.1-1.5.1-5.9 0-7.4zm-2 9a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5 17.3c-.5-1.2-.4-4-.4-5.3s-.1-4.1.4-5.3A3 3 0 0 1 6.7 5c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4A3 3 0 0 1 19 6.7c.5 1.2.4 4 .4 5.3s.1 4.1-.4 5.3z",
  },
  {
    label: "YouTube",
    href: site.social.youtube,
    path: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z",
  },
  {
    label: "WhatsApp",
    href: whatsappLink(waText),
    path: "M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm0-21.6A11.8 11.8 0 0 0 1.9 18L.2 24l6.2-1.6A11.8 11.8 0 1 0 12 .2Z",
  },
];

function ColTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 font-display text-base font-semibold text-ink">
      <span className="h-2 w-2 rounded-full bg-gold-400" />
      {children}
    </p>
  );
}

const linkClass =
  "group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-brand-700";

export async function Footer() {
  const { lang, t } = await getI18n();
  const f = t.footer;
  const navLinks = navIds.map((id, i) => ({
    href: `/${lang}#${id}`,
    label: t.nav.items[i],
  }));
  navLinks.splice(6, 0, { href: `/${lang}/gallery`, label: t.nav.gallery });
  const donationMethods = [
    {
      icon: Building2,
      title: f.bank,
      text: `${donation.bank.bankName} · ${donation.bank.accountNumber}`,
    },
    { icon: Wallet, title: f.jazzcash, text: donation.jazzcash.number },
  ];
  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-white via-cream to-brand-50">
      {/* Decorative background */}
      <div aria-hidden className="grain absolute inset-0 opacity-60" />
      <Pattern className="pointer-events-none absolute -end-40 top-1/3 h-[620px] w-[620px] animate-spin-slow text-brand-700/[0.05]" />
      <Pattern className="pointer-events-none absolute -start-52 bottom-0 h-[520px] w-[520px] animate-spin-slow text-gold-500/[0.08]" />
      <Particles count={10} className="bg-brand-300/70" />
      <FloatingShapes set="cta" />

      <div className="relative">
        <FooterWordmark text={f.wordmark} whole={lang === "ar"} />

        {/* Newsletter / connect strip */}
        <div className="mx-auto mt-10 max-w-6xl px-5">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-700 px-6 py-8 text-white sm:px-10">
            <Pattern className="pointer-events-none absolute -end-16 -top-24 h-72 w-72 animate-spin-slow text-white/10" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {f.updatesBefore}{" "}
                  <span className="font-serif font-medium italic text-gold-300">
                    {f.updatesAccent}
                  </span>
                </p>
                <p className="mt-2 max-w-md text-sm text-white/75">
                  {f.updatesText}
                </p>
              </div>
              <a
                href={whatsappLink(t.whatsapp.updates)}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-gold-400 px-6 py-3.5 font-semibold text-brand-900 transition-all hover:-translate-y-0.5 hover:bg-gold-300"
              >
                {f.join}
                <Arrow />
              </a>
            </div>
          </div>
        </div>

        {/* Columns */}
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_1.4fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo className="h-14 w-14" />
              <span className="font-display text-xl font-semibold text-brand-800">
                {t.name}
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              {t.tagline} {f.about}
            </p>
            <ul className="mt-6 flex gap-2.5">
              {socials(t.whatsapp.default).map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1 hover:rotate-6 hover:bg-brand-600 hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-[18px] w-[18px] fill-current"
                      aria-hidden
                    >
                      <path d={s.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs text-muted ring-1 ring-ink/5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              {t.registration}
            </p>
          </div>

          <nav aria-label={f.quickLinks}>
            <ColTitle>{f.quickLinks}</ColTitle>
            <ul className="mt-5 space-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    <span className="h-px w-0 bg-brand-500 transition-all duration-300 group-hover:w-3" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={f.programs}>
            <ColTitle>{f.programs}</ColTitle>
            <ul className="mt-5 space-y-3">
              {t.programs.items.map((p) => (
                <li key={p.title}>
                  <Link href={`/${lang}#programs`} className={linkClass}>
                    <span className="h-px w-0 bg-brand-500 transition-all duration-300 group-hover:w-3" />
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <ColTitle>{f.contact}</ColTitle>
            <address className="mt-5 space-y-3.5 text-sm not-italic text-muted">
              <p className="flex gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-500" />{" "}
                {t.address}
              </p>
              <a
                href={`mailto:${site.email}`}
                className="flex gap-3 hover:text-brand-700"
              >
                <Mail size={18} className="shrink-0 text-brand-500" />{" "}
                {site.email}
              </a>
              <a
                href={`tel:${site.phone.replace(/\s/g, "")}`}
                className="flex gap-3 hover:text-brand-700"
              >
                <Phone size={18} className="shrink-0 text-brand-500" />{" "}
                <span dir="ltr">{site.phone}</span>
              </a>
              <p className="flex gap-3">
                <Clock size={18} className="shrink-0 text-brand-500" />{" "}
                {f.hours}
              </p>
            </address>

            <div className="mt-6 space-y-2.5">
              {donationMethods.map((d) => (
                <div
                  key={d.title}
                  className="flex items-center gap-3 rounded-2xl bg-white/80 p-3 ring-1 ring-ink/5 backdrop-blur transition-transform duration-300 hover:translate-x-1 rtl:hover:-translate-x-1"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <d.icon size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">{d.title}</p>
                    <p className="truncate text-xs text-muted">{d.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-brand-200/60">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-muted sm:flex-row">
            <p>
              © {site.foundedYear}–2026 {t.name}. {f.rights}
            </p>
            <p className="inline-flex items-center gap-1.5">
              {f.madeWith}{" "}
              <Heart
                size={13}
                className="animate-pulse fill-rose-500 text-rose-500"
              />{" "}
              {f.forPakistan}
            </p>
            <a
              href="#top"
              className="group inline-flex items-center gap-1.5 font-medium text-brand-700"
            >
              {f.backToTop}
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 transition-transform duration-300 group-hover:-translate-y-1">
                <ArrowUpRight size={14} className="-rotate-45" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
