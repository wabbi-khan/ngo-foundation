// English wording for the whole site. ar.ts must have exactly the same shape.
// {placeholders} are filled in with fmt() from src/i18n/config.ts.

export const en = {
  name: "Hafsa Foundation",
  tagline: "Building hope. Creating lasting impact.",
  description:
    "Hafsa Foundation builds water wells, mosques and schools, and runs medical camps and food drives in underserved communities across Pakistan, with full documentation and official handover of every project.",
  address: "Hyderabad, Sindh, Pakistan",
  registration: "Registered non-profit in Pakistan · Reg. No. 0000/00",

  meta: {
    homeTitle: "Hafsa Foundation | Water Wells, Mosques & Schools in Pakistan",
    // Keep under ~160 characters.
    description:
      "Hafsa Foundation builds water wells, mosques and schools and runs medical camps across Pakistan. Give Sadaqah or Zakat with full transparency.",
    keywords: [
      "Hafsa Foundation",
      "NGO Pakistan",
      "charity Pakistan",
      "donate Pakistan",
      "water well donation Pakistan",
      "build a mosque Pakistan",
      "sadaqah jariyah",
      "zakat donation Pakistan",
      "Tharparkar water well",
      "school construction Pakistan",
      "medical camp Pakistan",
      "orphan sponsorship Pakistan",
      "ration drive Pakistan",
    ],
    ogAlt:
      "Hafsa Foundation: building water wells, mosques and schools across Pakistan",
    og: {
      eyebrow: "Charity across Pakistan",
      title: "Building hope across",
      accent: "Pakistan.",
      subtitle: "Water wells · Mosques · Schools · Medical camps",
    },
    ogCta: "Donate today",
    donateTitle: "Donate: Give Sadaqah & Zakat in Pakistan",
    donateDescription:
      "Donate Sadaqah or Zakat to Hafsa Foundation by bank transfer or JazzCash. Fund wells, mosques, schools and medical camps across Pakistan.",
    donateOgTitle: "Donate to Hafsa Foundation",
    donateOgDescription:
      "Your Sadaqah and Zakat, turned into wells, schools and smiles across Pakistan.",
    donateKeywords: [
      "donate Pakistan",
      "zakat online Pakistan",
      "sadaqah donation",
      "JazzCash donation",
      "donate water well Pakistan",
    ],
    donateOgAlt: "Donate to Hafsa Foundation: Sadaqah and Zakat for Pakistan",
    donateOg: {
      eyebrow: "Give Sadaqah & Zakat",
      title: "Your help turns into",
      accent: "smiles.",
      subtitle: "Bank transfer or JazzCash · once or monthly",
    },
    notFoundTitle: "Page not found",
  },

  nav: {
    label: "Main",
    items: ["Home", "Projects", "About", "Programs", "How We Work", "Contact"],
    gallery: "Gallery",
    homeAria: "Hafsa Foundation home",
    donateNow: "Donate now",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    switchLabel: "اقرأ بالعربية", // shown on the English site, so it is written in Arabic
  },

  currency: {
    label: "Currency",
    note: "Converted at the rate of {date}. Donations are received in PKR.",
    noteOffline: "Approximate conversion. Donations are received in PKR.",
    ratesBy: "Rates by Exchange Rate API",
  },
  whatsapp: {
    default: "Assalam-o-Alaikum! I would like to start a charity project.",
    startProject: "Assalam-o-Alaikum! I would like to start a project.",
    interested: "Assalam-o-Alaikum! I'm interested in: {program}",
    updates:
      "Assalam-o-Alaikum! Please add me to Hafsa Foundation project updates.",
    question: "Assalam-o-Alaikum! I have a question about donating.",
  },

  hero: {
    badge: "Serving communities in all provinces of Pakistan",
    srTitle: "Building hope across Pakistan, one well at a time.",
    lines: [
      ["Building", "hope"],
      ["across", "Pakistan."],
    ],
    accent: "hope",
    subline: "one well at a time",
    text: "We build water wells, mosques and schools and run medical camps for the families who need them most, from the deserts of Tharparkar to the valleys of Swat. Every project is documented, supervised and officially handed over.",
    startProject: "Start a program",
    seeWork: "See our work",
    donorsStrong: "2,400+ donors",
    donorsText: "trust us with",
    donorsText2: "their sadaqah jariyah",
    sceneLocation: "Mithi, Tharparkar · Sindh",
    sceneCaption: "Clean water, for generations.",
    completedLabel: "Just completed",
    completedValue: "Water well #1,251",
    progressTitle: "Masjid · Rajanpur",
    progressText: "PKR 1.08M of 1.5M raised",
    chip: "600+ people / day",
  },

  regionsLabel: "Where we work",
  regions: [
    "Khairpur",
    "Sukkur",
    "Tharparkar",
    "Tando Jam",
    "Matiari",
    "Digri",
  ],

  statsLabel: "Our impact",
  stats: [
    "Water wells built",
    "Mosques constructed",
    "Schools supported",
    "People reached",
  ],

  velocity: ["Water", "Education", "Health", "Faith", "Hope"],

  about: {
    eyebrow: "About us",
    quote: "“The best of people are those who are most beneficial to others.”",
    quoteSource: "Hadith (al-Mu‘jam al-Awsat)",
    years: "Years of service",
    districts: "Districts reached",
    titleBefore: "Your",
    titleHighlight: "trusted partner",
    titleAfter: "for charity work in Pakistan",
    text: "Hafsa Foundation turns your generosity into projects that last: wells that run for decades, mosques that fill every Jummah, and classrooms full of children. We plan, build, document and hand over each project, so you know your sadaqah reached the right people.",
    cards: [
      ["Careful planning", "Every site is surveyed for real need."],
      ["Quality builds", "Durable materials and engineering oversight."],
      ["Official handover", "Projects handed to the community."],
    ],
  },

  programs: {
    eyebrow: "Our programs",
    titleBefore: "Choose the good you want to",
    titleHighlight: "leave behind",
    text: "Sponsor a complete project in your name or the name of a loved one, as sadaqah jariyah that continues long after.",
    from: "From",
    perMonth: "/ mo",
    enquire: "Enquire about {program} on WhatsApp",
    readMore: "Read more",
    readMoreAria: "Read more about {program}",
    atAGlance: "At a glance",
    moreDetails: "+{n} more",
    close: "Close",
    askWhatsApp: "Ask on WhatsApp",
    items: [
      {
        title: "Water Wells",
        text: "Hand-pump, electric and solar wells bringing clean drinking water to villages in Thar, Cholistan and beyond.",
      },
      {
        title: "Mosque Construction",
        text: "From small village masjids to full community centres, designed, built and handed over to the local committee.",
      },
      {
        title: "Schools & Education",
        text: "Classrooms, furniture, books and teacher stipends so children in remote areas never stop learning.",
      },
      {
        title: "Medical Camps",
        text: "Free check-ups, medicines and eye camps run with qualified doctors in underserved districts.",
      },
      {
        title: "Food & Ration Drives",
        text: "Monthly ration packs, Ramadan iftar and Qurbani meat distribution for families in need.",
      },
      {
        title: "Orphan Sponsorship",
        text: "Education, healthcare and monthly support for orphaned children, with regular progress updates.",
      },
    ],
  },

  process: {
    eyebrow: "How we work",
    titleBefore: "Six clear steps from intention to",
    titleHighlight: "impact",
    text: "A simple, accountable process. You stay informed at every stage, with photos, videos and reports straight from the site.",
    steps: [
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
    ],
  },

  projects: {
    eyebrow: "Recent projects",
    titleBefore: "Real projects, real places,",
    titleAccent: "real change",
    status: { completed: "Completed", inProgress: "In progress" },
    items: [
      {
        title: "Solar Water Well",
        location: "Mithi, Tharparkar · Sindh",
        impact: "Serves 600+ villagers daily",
      },
      {
        title: "Masjid Al-Noor",
        location: "Rajanpur · Punjab",
        impact: "Prayer space for 300 worshippers",
      },
      {
        title: "Girls' Primary School",
        location: "Upper Swat · Khyber Pakhtunkhwa",
        impact: "120 students enrolled",
      },
      {
        title: "Free Eye Camp",
        location: "Muzaffargarh · Punjab",
        impact: "1,400 patients treated, 210 surgeries",
      },
      {
        title: "20 Hand-pump Wells",
        location: "Umerkot · Sindh",
        impact: "Clean water for 14 villages",
      },
      {
        title: "Ramadan Ration Drive",
        location: "Quetta · Balochistan",
        impact: "2,500 families fed for a month",
      },
    ],
    turn: "Your turn",
    nextBefore: "Your project could be",
    nextAccent: "next.",
    nextText:
      "Choose a well, masjid, school or camp, and we'll build it in your name or for a loved one.",
    startProject: "Start a project",
    flipHint: "tap or press Enter to read more",
    seePhotos: "See {count} photos",
    seePhotosAria: "See the photos of {project}",
    keepScrolling: "Keep scrolling →",
  },

  why: {
    eyebrow: "Why choose us",
    titleBefore: "Complete",
    titleAccent: "transparency",
    titleAfter: ", from first brick to final handover",
    text: "Our guarantee: specification compliance, full documentation, periodic reports and an official handover for every project.",
    cta: "Talk to our team",
    features: [
      {
        title: "Direct supervision",
        text: "Our own engineers and field staff manage every site, with no middlemen.",
      },
      {
        title: "Geotagged documentation",
        text: "Photos and videos with GPS location, so you can see exactly where your money went.",
      },
      {
        title: "Transparent reporting",
        text: "Written agreements, official receipts and periodic progress reports.",
      },
      {
        title: "Official handover",
        text: "Projects are handed to local committees and authorities to last for decades.",
      },
    ],
  },

  cta: {
    titleBefore: "Start your sadaqah jariyah",
    titleCircle: "today",
    text: "Message us on WhatsApp and our team will help you choose a project, a location and a budget, then keep you updated until it is complete.",
    donateOnline: "Donate online",
    chat: "Chat on WhatsApp",
  },

  footer: {
    wordmark: "Hafsa",
    updatesBefore: "Get project updates on",
    updatesAccent: "WhatsApp",
    updatesText:
      "Photos and videos from our sites across Pakistan, straight to your phone. No spam, ever.",
    join: "Join updates",
    about:
      "Building wells, mosques and schools for communities across Pakistan.",
    quickLinks: "Quick links",
    programs: "Our programs",
    contact: "Get in touch",
    hours: "Mon – Sat, 9:00 am – 6:00 pm",
    bank: "Bank transfer",
    jazzcash: "JazzCash",
    rights: "All rights reserved.",
    madeWith: "Made with",
    forPakistan: "for Pakistan",
    backToTop: "Back to top",
  },

  donatePage: {
    home: "Home",
    donate: "Donate",
    titleBefore: "Your help turns into",
    titleAccent: "smiles",
    titleAfter: ".",
    introBefore: "Give",
    introHighlight: "Sadaqah or Zakat",
    introAfter:
      "in under two minutes by bank transfer or JazzCash, and see exactly where it goes.",
    formLabel: "Donation form",
    schemaDescription:
      "Give Sadaqah or Zakat to Hafsa Foundation by bank transfer or JazzCash.",
    faqEyebrow: "Questions",
    faqTitleBefore: "Giving, made",
    faqTitleHighlight: "simple",
    stillUnsure: "Still unsure?",
    askWhatsApp: "Ask us on WhatsApp",
    faqs: [
      {
        q: "How do I know my donation arrived?",
        a: "After you pay, tap “Confirm on WhatsApp” and send your payment screenshot. Our team checks it against your reference number and replies with your receipt.",
      },
      {
        q: "Can I give Zakat?",
        a: "Yes. Choose “Zakat” as the type of giving and we record it separately, so it is only used for people who are eligible to receive Zakat.",
      },
      {
        q: "How does monthly giving work with bank transfer or JazzCash?",
        a: "Choose “Give monthly” and we'll send you a friendly WhatsApp reminder each month with your reference. You can also set up a standing order in your banking app.",
      },
      {
        q: "Can I donate from outside Pakistan?",
        a: "Yes. Use the IBAN and SWIFT code under Bank transfer from any international bank, or message us on WhatsApp and we'll help. Card payments are coming soon.",
      },
      {
        q: "Can I donate in someone's name?",
        a: "Of course. Fill in “On behalf of / in memory of” and we'll mention the name in your receipt and, for full projects, on the dedication plaque.",
      },
    ],
  },

  form: {
    stepDonation: "1. Your donation",
    stepPayment: "2. Payment",
    chooseFund: "Choose where it goes",
    generalFund: "General Fund",
    generalHint: "Where the need is greatest",
    fromPrice: "From {price}",
    typeTitle: "Type of giving",
    types: {
      sadaqah: ["Sadaqah", "Voluntary charity"],
      zakat: ["Zakat", "Obligatory alms"],
      jariyah: ["Sadaqah Jariyah", "Ongoing charity"],
      fidya: ["Fidya / Kaffarah", "Expiation"],
    },
    amountTitle: "Amount",
    frequency: "Frequency",
    once: "Give once",
    monthly: "Give monthly",
    currency: "PKR",
    custom: "Custom",
    other: "Other",
    customAria: "Custom amount in {currency}",
    enterAmount: "Enter amount",
    // Shown under the amount buttons. TODO: replace with your real cost figures.
    impact: {
      "2500": "{amount} feeds a family for a week.",
      "5000": "{amount} buys a month of rations for a family.",
      "10000": "{amount} provides medicines for 20 patients at a medical camp.",
      "25000": "{amount} covers a big share of a hand-pump water well.",
    } as Record<string, string>,
    detailsTitle: "Your details",
    fullName: "Full name *",
    namePlaceholder: "e.g. Ahmed Khan",
    phone: "Phone / WhatsApp *",
    email: "Email",
    emailHint: "(for receipt)",
    city: "City",
    cityPlaceholder: "e.g. Lahore",
    onBehalf: "On behalf of / in memory of",
    optional: "(optional)",
    onBehalfPlaceholder: "e.g. my late father, Muhammad Aslam",
    anonymous: "Keep my donation anonymous",
    errors: {
      amount: "Please enter at least {amount}.",
      name: "Please enter your name.",
      phone: "Please enter a valid phone number, e.g. 0300 1234567.",
      email: "Please check your email address.",
    },
    continue: "Continue to payment · {amount}",
    edit: "Edit donation",
    howToPay: "Choose how to pay",
    methods: {
      bank: ["Bank transfer", "IBAN / Raast"],
      jazzcash: ["JazzCash", "Mobile wallet"],
      card: ["Card", "Coming soon"],
    },
    bankHeading: "Transfer to our bank account",
    jazzHeading: "Send to our JazzCash account",
    rows: {
      bank: "Bank",
      accountTitle: "Account title",
      accountNumber: "Account number",
      iban: "IBAN (also works with Raast)",
      branch: "Branch",
      branchCode: "Branch code",
      swift: "SWIFT (for overseas transfers)",
      jazzNumber: "JazzCash number",
    },
    jazzSteps:
      "Open the JazzCash app → Send Money → JazzCash Account → enter the number above. You can also send from any bank app using the “Mobile Wallet” option.",
    referenceLabel: "Write this reference in the payment note",
    copy: "Copy",
    copied: "Copied",
    copyAria: "Copy {label}",
    referenceAria: "Copy reference",
    confirmTitle: "Confirm your donation",
    confirmText:
      "After paying, send us the screenshot on WhatsApp. Your donation details are filled in for you, and we'll reply with your receipt.",
    confirmTextMonthly:
      "After paying, send us the screenshot on WhatsApp. Your donation details are filled in for you, and we'll reply with your receipt and a friendly reminder each month.",
    confirmButton: "I've paid. Confirm on WhatsApp",
    yourGift: "Your gift",
    everyMonth: "every month",
    oneTime: "one-time donation",
    summary: {
      fund: "Fund",
      type: "Type",
      payment: "Payment",
      paymentAny: "Bank transfer or JazzCash",
      onBehalf: "On behalf of",
    },
    trust: [
      "Every rupee is recorded and receipted",
      "We never ask for your card or PIN",
      "Photo and video updates from the project site",
    ],
    // The WhatsApp message the donor sends after paying.
    message: {
      intro: "Assalam-o-Alaikum! I have sent a donation to Hafsa Foundation.",
      reference: "Reference",
      amount: "Amount",
      monthly: "(monthly)",
      fund: "Fund",
      type: "Type",
      paidVia: "Paid via",
      name: "Name",
      anonymous: "(please keep anonymous)",
      phone: "Phone",
      email: "Email",
      city: "City",
      onBehalf: "On behalf of",
      attach: "I am attaching the payment screenshot below.",
    },
  },

  gallery: {
    metaTitle: "Gallery: Our Projects Across Pakistan",
    metaDescription:
      "Photos from Hafsa Foundation's water wells, mosques, schools, medical camps and food drives across Sindh, Pakistan.",
    eyebrow: "Gallery",
    titleBefore: "Moments of",
    titleAccent: "hope",
    titleAfter: "from the field",
    intro:
      "Real photos from our project sites: every well, classroom and smile your support made possible.",
    projectPhotos: "Photos from {project}",
    all: "All",
    other: "Other",
    photos: "{count} photos",
    empty: "Photos are coming soon",
    emptyText:
      "Our team is adding pictures from recent projects. Please check back shortly.",
    loadMore: "Load more photos",
    open: "Open photo: {caption}",
    close: "Close",
    previous: "Previous photo",
    next: "Next photo",
    counter: "{n} of {total}",
  },

  notFound: {
    titleBefore: "This page has",
    titleAccent: "wandered off",
    text: "The page you're looking for doesn't exist, but there's still plenty of good to do.",
    home: "Back to home",
    donate: "Donate",
  },
};

export type Dictionary = typeof en;
