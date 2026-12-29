"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/client";
import { navIds } from "@/lib/site";
import { CurrencySwitcher } from "./currency";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

export function Navbar() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { lang, t } = useI18n();
  const navLinks = navIds.map((id, i) => ({
    href: `/${lang}#${id}`,
    label: t.nav.items[i],
  }));
  navLinks.splice(6, 0, { href: `/${lang}/gallery`, label: t.nav.gallery });

  // Which link is "active": the page you're on, or on the homepage the section you've scrolled to.
  const pathname = usePathname() ?? "";
  const isHome = pathname === `/${lang}` || pathname === `/${lang}/`;
  const [section, setSection] = useState<string>("home");
  const active = isHome
    ? `/${lang}#${section}`
    : navLinks.find((l) => !l.href.includes("#") && pathname.startsWith(l.href))
        ?.href;

  useEffect(() => {
    if (!isHome) return;
    const update = () => {
      const line = window.innerHeight * 0.35;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      let current: string = navIds[0];
      for (const id of navIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (atBottom) current = navIds[navIds.length - 1];
      setSection(current);
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  return (
    <header className="fixed inset-x-0 top-0 z-50 animate-drop-in px-4 pt-3">
      <nav
        aria-label={t.nav.label}
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 sm:px-6 ${
          scrolled
            ? "border border-ink/5 bg-white/80 shadow-[0_8px_30px_rgba(15,31,46,0.08)] backdrop-blur-xl"
            : "border border-transparent bg-transparent"
        }`}
      >
        <Link
          href={`/${lang}`}
          className="flex items-center gap-2.5"
          aria-label={t.nav.homeAria}
        >
          <Logo className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <span className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-brand-800 sm:text-lg">
            {t.name}
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => {
            const on = l.href === active;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={
                    on
                      ? l.href.includes("#")
                        ? "location"
                        : "page"
                      : undefined
                  }
                  className={`group relative isolate block whitespace-nowrap rounded-full px-2 py-2 text-sm font-medium xl:px-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                    on ? "text-brand-700" : "text-ink/75 hover:text-brand-700"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 -z-10 rounded-full bg-brand-50 ring-1 ring-brand-200/70"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  {l.label}
                  <span
                    className={`absolute inset-x-2 bottom-1 h-px xl:inset-x-3.5 origin-left bg-brand-500 transition-transform duration-300 rtl:origin-right ${
                      on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {/* Desktop only; on smaller screens it sits inside the menu. */}
          <span className="hidden items-center gap-2 lg:inline-flex">
            <span className="hidden xl:inline-flex">
              <CurrencySwitcher />
            </span>
            <LanguageSwitcher />
          </span>
          <Link
            href={`/${lang}/donate`}
            className="hidden whitespace-nowrap rounded-full bg-brand-600 px-4 py-2.5 xl:px-5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-700 sm:inline-flex"
          >
            {t.nav.donateNow}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-ink/5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-ink/5 bg-white/95 p-3 shadow-xl backdrop-blur-xl lg:hidden"
          >
            <ul className="flex flex-col">
              {navLinks.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, x: lang === "ar" ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={
                      l.href === active
                        ? l.href.includes("#")
                          ? "location"
                          : "page"
                        : undefined
                    }
                    className={`relative flex items-center justify-between rounded-xl px-4 py-3 font-medium transition-colors ${
                      l.href === active
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink/80 hover:bg-brand-50/60 hover:text-brand-700"
                    }`}
                  >
                    {l.href === active && (
                      <span className="absolute inset-y-2.5 start-0 w-1 rounded-full bg-brand-600" />
                    )}
                    {l.label}
                    {l.href === active && (
                      <span className="h-2 w-2 rounded-full bg-gold-400" />
                    )}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-2 flex gap-2">
              <Link
                href={`/${lang}/donate`}
                className="block flex-1 rounded-xl bg-brand-600 px-4 py-3 text-center font-semibold text-white"
              >
                {t.nav.donateNow}
              </Link>
              <LanguageSwitcher className="justify-center rounded-xl px-4" />
            </div>
            <CurrencySwitcher className="mt-2 flex w-full" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        aria-hidden
        style={{ scaleX: scrollYProgress }}
        className="fixed inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r rtl:origin-right rtl:bg-gradient-to-l from-brand-500 via-brand-400 to-gold-400"
      />
    </header>
  );
}
