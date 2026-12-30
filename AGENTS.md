<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Hafsa Foundation website: guide for agents

Charity website for **Hafsa Foundation**, an NGO building water wells, mosques and schools, and running medical camps and food drives, in **Sindh, Pakistan**. Light theme, lots of 2D motion, **English + Arabic (RTL)**. An owner-only admin page manages the photo gallery, the homepage projects and the homepage programs.

## Working rules

- **No git operations.** Don't `git commit`, `stash`, `push` or `reset`. The owner commits and pushes themselves. Only edit files.
- **Never print, log or commit secrets.** `.env` is gitignored (`.env*`). Don't echo its values; mask them if you need to show that a variable is set.
- **Payments:** the donate page shows bank and JazzCash details for manual transfer. Never add a form that collects card numbers.
- **Every user-facing string goes in both dictionaries** (`en.ts` and `ar.ts`). The admin page is the only English-only area.
- Check changes with `npx eslint src`, then `npm run build`. Production test server: `npx next start -p 3123`. Only stop processes you started.
- **Build gotcha:** if `npm run build` fails on a type error inside `.next/dev/types/validator.ts`, that file was left behind by a running `next dev`. Delete it (`rm -f .next/dev/types/validator.ts`) and build again. Don't kill the owner's dev server.

## Stack

- Next.js 16 App Router with Turbopack and the `src/` directory. In `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`, security headers, `poweredByHeader: false`.
- React 19, TypeScript, Tailwind CSS v4 (CSS-first config in `src/app/globals.css`; there is no `tailwind.config`).
- framer-motion for animation, lucide-react for icons.
- Fonts: Poppins (display), a serif italic for accent words, Tajawal for Arabic.
- Cloudinary: image hosting plus a JSON file that acts as the projects "database".
- Firebase Auth: admin login only. jose verifies Firebase ID tokens on the server.

## Layout

```
src/
  proxy.ts                  # Next 16 "proxy" (was middleware): adds /en or /ar to URLs without a locale
  app/
    [lang]/layout.tsx       # <html lang dir>, fonts, I18nProvider, ScrollToTop
    [lang]/page.tsx         # Homepage (sections from components/)
    [lang]/donate/          # Donate page (bank + JazzCash, reference code)
    [lang]/gallery/         # Public photo gallery
    [lang]/admin/           # Owner admin (English only; /ar/admin redirects to /en/admin; noindex)
    [lang]/[...rest]        # Locale-aware 404
    sitemap.ts robots.ts manifest.ts, OG/Twitter images (lib/og.tsx)
  components/               # UI. Client components start with "use client"
  i18n/
    config.ts               # locales, dirOf, fmt() for {placeholders}, pkr()
    server.ts               # getI18n(): { lang, t, dir } for Server Components (uses next/root-params)
    client.tsx              # useI18n(): { lang, t, dir, rtl } for Client Components
    dictionaries/en.ts ar.ts  # All site text. ar must match en's type (Dictionary)
  lib/
    site.ts                 # Contact details, bank / JazzCash, nav ids, stats, programs, sample projects
    seo.tsx                 # JSON-LD helpers, languageAlternates
    gallery*.ts             # Gallery: shared types (-shared), cached reader, server actions (-actions)
    projects*.ts            # Projects: same three-file pattern
    programs*.ts            # Programs ("Our programs" cards): same three-file pattern
    cloudinary-server.ts    # Server-only Cloudinary helpers (sign, destroy, tags). Never import in client code
    admin-auth.ts           # requireAdmin(idToken): verifies the Firebase token and ADMIN_EMAILS
    firebase-client.ts      # Browser Firebase Auth (session persistence)
```

## Internationalisation (EN / AR)

- Every page lives under `/[lang]`. Read the language with `getI18n()` on the server or `useI18n()` on the client; never parse the URL yourself.
- RTL: use Tailwind logical utilities (`ps-`, `pe-`, `start-`, `end-`, `ms-`, `me-`, `text-start`) and the `rtl:` variant, e.g. `rtl:-scale-x-100` on directional arrows. Don't use `left` or `right` for anything that should mirror.
- Arabic headings need more line height (`rtl:leading-[1.3]`).
- Language switching: `LanguageSwitcher` swaps the `/en` ↔ `/ar` prefix and sets the `NEXT_LOCALE` cookie.

## Data & admin

### Gallery

- Photos are on Cloudinary with tag `hafsa-gallery`. Metadata (caption, category, district) is stored as Cloudinary _context_.
- Listed with the Admin API in `getGalleryPhotos()`, which uses `"use cache"` + `cacheTag("gallery")` + `cacheLife("minutes")`.

### Projects

- The homepage slider data is one JSON file on Cloudinary: `hafsa-data/projects.json` (raw resource). Cover photos are in folder `hafsa-projects`, tag `hafsa-project`.
- If that file doesn't exist yet, `sampleProjectList()` (from `site.ts` + dictionaries) is shown.
- Each project has `en` and `ar` text. Empty Arabic fields fall back to English (`projectText()`).
- An optional `description` makes the homepage card flip over on hover or tap.
- `image` is the card thumbnail; `photos` (up to 30) are extra photos uploaded from the project editor (same folder and tag, not in the gallery tag). `projectAlbum()` = thumbnail + photos.
- Projects with photos get their own tab on the gallery page. Homepage cards link to `/[lang]/gallery?project=<id>`; `GalleryGrid` reads `?project=` in a small Suspense-wrapped component so the gallery stays prerendered. Project photos also appear under "All" and their category.
- Removed or replaced project photos are cleaned up with `deleteProjectImages()` after a successful save (skips photos another project still uses).

### Programs

- The homepage "Our programs" cards come from `hafsa-data/programs.json` (raw resource). Photos are in folder `hafsa-programs`, tag `hafsa-program`.
- Until that file exists, `sampleProgramList()` (built from `site.programs` + dictionaries) is shown.
- Each program has a type (`category`, one of the 6 fixed program icons), a price in PKR (0 hides it), a per-month flag, `en`/`ar` title, tagline and description, and up to 6 detail rows (icon + label + value).
- `components/ProgramsGrid.tsx` shows the cards (text is clamped) and a "Read more" sheet with the full text. `components/AdminPrograms.tsx` is the editor. Shared admin form pieces are in `components/admin-ui.tsx`.
- The donate form, footer and gallery categories still use the 6 fixed program types, not this list.

### Currency

- All prices are stored and paid in **PKR**. Visitors can pick PKR, USD or EUR (navbar on wide screens, mobile menu, above the program cards, donate form); the choice is kept in `localStorage`.
- `lib/currency.ts` `getRates()` fetches daily rates from open.er-api.com (free, no key; `"use cache"`, `cacheLife("hours")`, falls back to fixed rates). Its terms require the "Rates by Exchange Rate API" link, shown by `CurrencyNote`.
- When USD or EUR is picked, prices show only in that currency (no PKR, no ≈). The donate form then offers its own round amounts (`foreignPresets`) and converts the choice to PKR internally; the WhatsApp confirmation still includes the PKR figure for the owner.
- Use `Price`, `useCurrency().money()` / `convert()` and `CurrencySwitcher` from `components/currency.tsx`.

### Uploads

1. The browser converts the image to WebP (≤2400px) with `toWebp()` in `components/admin-shared.ts`.
2. It asks a **server action** for a signed upload. Signing uses `allowed_formats`, so SVGs and other files are refused.
3. It uploads straight to Cloudinary. The API secret never reaches the browser.

### Shared photos

A photo can carry both tags (project cover + gallery). Deleting it from one place only removes that tag while the other still uses it; a photo nobody uses is destroyed. Keep this behaviour.

### Admin security

- Every server action calls `requireAdmin(idToken)` first. Server actions are public POST endpoints.
- `requireAdmin` checks: RS256 signature against Google's keys, issuer and audience = Firebase project, `sign_in_provider === "password"`, and that the email is in `ADMIN_EMAILS`.
- Validate every input with the `clean*` helpers and id regexes (`^hafsa-…/[\w-]+$`).

### Caching

- After a change, call `updateTag("gallery" | "projects" | "programs")`. This only works inside Server Actions.
- Fetches inside `"use cache"` functions use `cache: "no-store"`, so updateTag isn't defeated by the fetch cache.

### Images

- Delivery goes through `cloudinaryUrl()` (`f_auto,q_auto,c_limit,w_N`) with a custom `next/image` loader.
- Always handle load errors by falling back to the illustration or placeholder; never show a broken image.

## Environment variables (`.env`, and the same on the host)

| Name                                                                     | Used for                                                  |
| ------------------------------------------------------------------------ | --------------------------------------------------------- |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`   | Gallery and projects (secret: server only)                |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` | Admin login (public by design)                            |
| `ADMIN_EMAILS`                                                           | Comma-separated emails allowed to use the admin page      |
| `NEXT_PUBLIC_SITE_URL`                                                   | Canonical URL for SEO, sitemap and OG (see `lib/site.ts`) |

## UI conventions

- **Colours:** use the `globals.css` tokens: `brand-50…900` (logo blues), `gold-100…500`, `cream`, `ink`, `muted`. Don't hardcode hex colours in components.
- **Content must be visible without JavaScript.** Above-the-fold entrances use CSS animations (`animate-fade-up`, `animate-drop-in`), not framer-motion `initial={{opacity:0}}`, so pages never flash blank before hydration.
  - framer-motion is fine for in-view reveals further down and for interactions.
- **Links:** internal links use `next/link` (plain `<a>` causes full page reloads).
- **Navbar:** highlights the active page or homepage section (scroll-spy over `navIds`).
- **Accessibility:** respect `prefers-reduced-motion` (handled globally, plus `motion-reduce:`). Interactive elements need labels; dialogs need `role="dialog"`, Esc to close and a body scroll lock.

## Known placeholders / open items

- `site.email` (`info@example.org`) and the JazzCash number in `lib/site.ts` are placeholders.
- The Arabic dictionary should be reviewed by a native speaker.
- Proposed but not built: auto-translating English to Arabic in the admin page (Google Cloud Translation or Claude API, waiting for the owner's choice and API key).
