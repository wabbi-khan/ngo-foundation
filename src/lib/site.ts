// Central place for all site content. Replace the placeholder values
// (name, phone, numbers, prices, projects) with your organisation's real data.

export const site = {
  name: "Hafsa Foundation",
  shortName: "Hafsa Foundation",
  tagline: "Building hope. Creating lasting impact.",
  description:
    "Hafsa Foundation builds water wells, mosques and schools, and runs medical camps and food drives in underserved communities across Pakistan — with full documentation and official handover of every project.",
  // Set NEXT_PUBLIC_SITE_URL in your hosting settings (e.g. https://www.hafsafoundation.org).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.example.org").replace(/\/$/, ""),
  // Short description for search results (keep under ~160 characters).
  seoDescription:
    "Hafsa Foundation builds water wells, mosques and schools and runs medical camps across Pakistan. Give Sadaqah or Zakat with full transparency.",
  email: "info@example.org",
  phone: "+92 300 0000000",
  whatsapp: "923000000000", // international format, digits only
  address: "Office 12, Blue Area, Islamabad, Pakistan",
  foundedYear: 2014,
  registration: "Registered non-profit in Pakistan · Reg. No. 0000/00",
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

export const whatsappLink = (
  text = "Assalam-o-Alaikum! I would like to start a charity project.",
) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "Projects", href: "/#projects" },
  { label: "About", href: "/#about" },
  { label: "Programs", href: "/#programs" },
  { label: "How We Work", href: "/#process" },
  { label: "Contact", href: "/#contact" },
];

export const regions = [
  "Sindh",
  "Punjab",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Gilgit-Baltistan",
  "Azad Kashmir",
  "Islamabad",
  "Tharparkar",
  "Cholistan",
  "Swat Valley",
];

export const stats = [
  { value: 1250, suffix: "+", label: "Water wells built" },
  { value: 85, suffix: "+", label: "Mosques constructed" },
  { value: 40, suffix: "", label: "Schools supported" },
  { value: 320000, suffix: "+", label: "People reached" },
];

export type ProgramIcon =
  | "droplets"
  | "landmark"
  | "school"
  | "stethoscope"
  | "wheat"
  | "heart";

export const programs: {
  icon: ProgramIcon;
  title: string;
  text: string;
  from: string;
}[] = [
  {
    icon: "droplets",
    title: "Water Wells",
    text: "Hand-pump, electric and solar wells bringing clean drinking water to villages in Thar, Cholistan and beyond.",
    from: "PKR 65,000",
  },
  {
    icon: "landmark",
    title: "Mosque Construction",
    text: "From small village masjids to full community centres — designed, built and handed over to the local committee.",
    from: "PKR 1,500,000",
  },
  {
    icon: "school",
    title: "Schools & Education",
    text: "Classrooms, furniture, books and teacher stipends so children in remote areas never stop learning.",
    from: "PKR 450,000",
  },
  {
    icon: "stethoscope",
    title: "Medical Camps",
    text: "Free check-ups, medicines and eye camps run with qualified doctors in underserved districts.",
    from: "PKR 120,000",
  },
  {
    icon: "wheat",
    title: "Food & Ration Drives",
    text: "Monthly ration packs, Ramadan iftar and Qurbani meat distribution for families in need.",
    from: "PKR 8,500",
  },
  {
    icon: "heart",
    title: "Orphan Sponsorship",
    text: "Education, healthcare and monthly support for orphaned children, with regular progress updates.",
    from: "PKR 6,000 / mo",
  },
];

export const steps = [
  {
    title: "Choose your project",
    text: "Tell us what you want to build and where. We suggest locations with the greatest need.",
  },
  {
    title: "Site survey & approval",
    text: "Our field team surveys the site, verifies need and shares a clear cost estimate.",
  },
  {
    title: "Agreement & receipt",
    text: "You receive a written agreement and an official receipt for every rupee.",
  },
  {
    title: "Supervised construction",
    text: "Our engineers oversee the work on-site, with geotagged photos at every stage.",
  },
  {
    title: "Progress reports",
    text: "Regular photo and video updates are shared with you on WhatsApp and email.",
  },
  {
    title: "Official handover",
    text: "The completed project is handed to the community with a dedication plaque in your name.",
  },
];

export const projects: {
  title: string;
  location: string;
  impact: string;
  status: "Completed" | "In progress";
  year: string;
  icon: ProgramIcon;
  tone: string;
}[] = [
  {
    title: "Solar Water Well",
    location: "Mithi, Tharparkar · Sindh",
    impact: "Serves 600+ villagers daily",
    status: "Completed",
    year: "2026",
    icon: "droplets",
    tone: "from-sky-200 via-emerald-100 to-amber-100",
  },
  {
    title: "Masjid Al-Noor",
    location: "Rajanpur · Punjab",
    impact: "Prayer space for 300 worshippers",
    status: "Completed",
    year: "2025",
    icon: "landmark",
    tone: "from-amber-100 via-orange-100 to-rose-100",
  },
  {
    title: "Girls' Primary School",
    location: "Upper Swat · Khyber Pakhtunkhwa",
    impact: "120 students enrolled",
    status: "In progress",
    year: "2026",
    icon: "school",
    tone: "from-emerald-100 via-teal-100 to-sky-100",
  },
  {
    title: "Free Eye Camp",
    location: "Muzaffargarh · Punjab",
    impact: "1,400 patients treated, 210 surgeries",
    status: "Completed",
    year: "2025",
    icon: "stethoscope",
    tone: "from-rose-100 via-pink-50 to-violet-100",
  },
  {
    title: "20 Hand-pump Wells",
    location: "Umerkot · Sindh",
    impact: "Clean water for 14 villages",
    status: "Completed",
    year: "2025",
    icon: "droplets",
    tone: "from-cyan-100 via-sky-100 to-indigo-100",
  },
  {
    title: "Ramadan Ration Drive",
    location: "Quetta · Balochistan",
    impact: "2,500 families fed for a month",
    status: "Completed",
    year: "2026",
    icon: "wheat",
    tone: "from-yellow-100 via-amber-100 to-lime-100",
  },
];

export const features = [
  {
    icon: "shield" as const,
    title: "Direct supervision",
    text: "Our own engineers and field staff manage every site — no middlemen.",
  },
  {
    icon: "camera" as const,
    title: "Geotagged documentation",
    text: "Photos and videos with GPS location, so you can see exactly where your money went.",
  },
  {
    icon: "file" as const,
    title: "Transparent reporting",
    text: "Written agreements, official receipts and periodic progress reports.",
  },
  {
    icon: "badge" as const,
    title: "Official handover",
    text: "Projects are handed to local committees and authorities to last for decades.",
  },
];
