// Language-independent site data: contacts, accounts, prices, icons.
// All wording (English and Arabic) lives in src/i18n/dictionaries/en.ts and ar.ts.
// Replace the placeholder values below with your organisation's real data.

export const site = {
  // Set NEXT_PUBLIC_SITE_URL in your hosting settings (e.g. https://www.hafsafoundation.org).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.example.org").replace(/\/$/, ""),
  email: "info@example.org",
  phone: "+92 300 0000000",
  whatsapp: "923000000000", // international format, digits only
  foundedYear: 2014,
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
};

// Payment accounts shown on the donate page and in the footer.
// TODO: replace every value below with your organisation's real account details.
export const donation = {
  bank: {
    bankName: "Meezan Bank Limited",
    accountTitle: "Hafsa Foundation",
    accountNumber: "0000-0000000000",
    iban: "PK00MEZN0000000000000000",
    branch: "Blue Area Branch, Islamabad",
    swift: "MEZNPKKA",
  },
  jazzcash: {
    accountTitle: "Hafsa Foundation",
    number: "0300 0000000",
  },
  presets: [2500, 5000, 10000, 25000],
  minimum: 100,
};

export const whatsappLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

/** Section anchors on the home page, in menu order. Labels come from the dictionary (t.nav). */
export const navIds = ["home", "projects", "about", "programs", "process", "contact"] as const;

export const stats = [
  { value: 1250, suffix: "+" },
  { value: 85, suffix: "+" },
  { value: 40, suffix: "" },
  { value: 320000, suffix: "+" },
];

export type ProgramIcon = "droplets" | "landmark" | "school" | "stethoscope" | "wheat" | "heart";

/** Starting prices in PKR, in the same order as t.programs.items. */
export const programs: { icon: ProgramIcon; price: number; monthly?: boolean }[] = [
  { icon: "droplets", price: 65000 },
  { icon: "landmark", price: 1500000 },
  { icon: "school", price: 450000 },
  { icon: "stethoscope", price: 120000 },
  { icon: "wheat", price: 8500 },
  { icon: "heart", price: 6000, monthly: true },
];

/** In the same order as t.projects.items. */
export const projects: {
  status: "completed" | "inProgress";
  year: string;
  icon: ProgramIcon;
  tone: string;
}[] = [
  { status: "completed", year: "2026", icon: "droplets", tone: "from-sky-200 via-emerald-100 to-amber-100" },
  { status: "completed", year: "2025", icon: "landmark", tone: "from-amber-100 via-orange-100 to-rose-100" },
  { status: "inProgress", year: "2026", icon: "school", tone: "from-emerald-100 via-teal-100 to-sky-100" },
  { status: "completed", year: "2025", icon: "stethoscope", tone: "from-rose-100 via-pink-50 to-violet-100" },
  { status: "completed", year: "2025", icon: "droplets", tone: "from-cyan-100 via-sky-100 to-indigo-100" },
  { status: "completed", year: "2026", icon: "wheat", tone: "from-yellow-100 via-amber-100 to-lime-100" },
];

/** In the same order as t.why.features. */
export const featureIcons = ["shield", "camera", "file", "badge"] as const;
