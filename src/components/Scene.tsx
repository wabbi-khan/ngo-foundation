"use client";

import { motion } from "framer-motion";

// Illustrated desert-village scene used as the hero visual until real photos are added.
// To use a photo instead, replace <Scene /> in Hero.tsx with a next/image <Image fill />.
export function Scene() {
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Illustration of a village water well and mosque at sunrise in the Thar desert"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3f0" />
          <stop offset="0.55" stopColor="#f6e7c8" />
          <stop offset="1" stopColor="#f3d49a" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.6" stopColor="#f7d27a" />
          <stop offset="1" stopColor="#f7d27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dune1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9bf7a" />
          <stop offset="1" stopColor="#d99f55" />
        </linearGradient>
        <linearGradient id="dune2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6a35f" />
          <stop offset="1" stopColor="#b97f3f" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc7e0" />
          <stop offset="1" stopColor="#3a9cc0" />
        </linearGradient>
      </defs>

      <rect width="400" height="500" fill="url(#sky)" />
      <motion.circle
        cx="285"
        cy="190"
        r="90"
        fill="url(#sun)"
        initial={{ cy: 260, opacity: 0 }}
        animate={{ cy: 190, opacity: 1 }}
        transition={{ duration: 2.2, ease: "easeOut", delay: 0.5 }}
      />

      {/* Birds */}
      <motion.g
        stroke="#3b4a42"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        initial={{ x: -40 }}
        animate={{ x: 40 }}
        transition={{ duration: 14, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
      >
        <path d="M80 110 q8 -8 16 0 q8 -8 16 0" />
        <path d="M120 90 q6 -6 12 0 q6 -6 12 0" />
        <path d="M60 135 q5 -5 10 0 q5 -5 10 0" />
      </motion.g>

      {/* Far dunes */}
      <path d="M0 330 Q90 270 190 310 T400 290 V500 H0Z" fill="#efcf95" />

      {/* Mosque silhouette */}
      <g fill="#ffffff" opacity="0.95">
        <rect x="240" y="270" width="90" height="48" rx="2" />
        <path d="M285 230 a34 34 0 0 1 34 34 v8 h-68 v-8 a34 34 0 0 1 34 -34z" />
        <rect x="282" y="218" width="6" height="14" />
        <circle cx="285" cy="215" r="4" fill="#e7b746" />
        <rect x="226" y="236" width="10" height="82" />
        <path d="M226 236 l5 -14 l5 14z" />
        <rect x="334" y="236" width="10" height="82" />
        <path d="M334 236 l5 -14 l5 14z" />
        <path d="M276 318 v-22 a9 9 0 0 1 18 0 v22z" fill="#0b5a3a" opacity="0.7" />
      </g>

      {/* Near dunes */}
      <path d="M0 360 Q110 320 220 355 T400 345 V500 H0Z" fill="url(#dune1)" />
      <path d="M0 420 Q140 380 260 415 T400 405 V500 H0Z" fill="url(#dune2)" />

      {/* Well */}
      <g transform="translate(70 300)">
        <rect x="18" y="-38" width="6" height="74" fill="#6b4a2b" />
        <rect x="96" y="-38" width="6" height="74" fill="#6b4a2b" />
        <path d="M6 -44 L60 -70 L114 -44Z" fill="#0f7047" />
        <rect x="24" y="-22" width="72" height="4" fill="#6b4a2b" />
        <motion.g
          initial={{ y: 0 }}
          animate={{ y: [0, 18, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <line x1="60" y1="-18" x2="60" y2="2" stroke="#6b4a2b" strokeWidth="1.5" />
          <path d="M52 2 h16 l-2 12 h-12z" fill="#8a5a33" />
        </motion.g>
        <ellipse cx="60" cy="38" rx="52" ry="12" fill="#a8744a" />
        <rect x="8" y="22" width="104" height="18" fill="#c99566" />
        <ellipse cx="60" cy="22" rx="52" ry="12" fill="#d9a979" />
        <ellipse cx="60" cy="22" rx="42" ry="8" fill="url(#water)" />
        <motion.ellipse
          cx="60"
          cy="22"
          rx="12"
          ry="2.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          initial={{ scale: 0.4, opacity: 0.9 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
          style={{ transformOrigin: "60px 22px", transformBox: "view-box" }}
        />
      </g>

      {/* Child carrying water */}
      <g transform="translate(235 380)">
        <circle cx="10" cy="0" r="7" fill="#7a4b2a" />
        <path d="M2 8 h16 l4 30 h-24z" fill="#e7b746" />
        <rect x="3" y="38" width="5" height="16" fill="#7a4b2a" />
        <rect x="12" y="38" width="5" height="16" fill="#7a4b2a" />
        <path d="M-2 -16 h24 l-3 8 h-18z" fill="url(#water)" stroke="#2f7fa0" strokeWidth="1" />
      </g>

      {/* Shrubs */}
      <g fill="#4f8f5d">
        <circle cx="30" cy="430" r="14" />
        <circle cx="46" cy="436" r="10" />
        <circle cx="360" cy="424" r="12" />
        <circle cx="374" cy="430" r="9" />
      </g>
    </svg>
  );
}
