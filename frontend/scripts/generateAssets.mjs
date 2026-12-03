import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const srcAssets = path.join(frontendRoot, 'src', 'assets');
const publicAssets = path.join(frontendRoot, 'public', 'assets');

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

const writeAsset = (relPath, content) => {
  for (const base of [srcAssets, publicAssets]) {
    const fullPath = path.join(base, relPath);
    ensureDir(path.dirname(fullPath));
    fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
  }
};

// Copy branding SVGs to public/assets/branding as well
const brandingDir = path.join(srcAssets, 'branding');
if (fs.existsSync(brandingDir)) {
  for (const file of fs.readdirSync(brandingDir)) {
    const data = fs.readFileSync(path.join(brandingDir, file), 'utf8');
    const pubDest = path.join(publicAssets, 'branding', file);
    ensureDir(path.dirname(pubDest));
    fs.writeFileSync(pubDest, data, 'utf8');
  }
}

// Create icon & illustration assets so all requested directories are populated meaningfully
writeAsset(
  'icons/campus-node.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="20" fill="#111E33" stroke="#3B82F6" stroke-width="2"/>
    <path d="M16 16L32 32M32 16L16 32" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
    <circle cx="24" cy="24" r="4" fill="#F8FAFC"/>
  </svg>`
);

writeAsset(
  'illustrations/campusbot-hero.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" fill="none">
    <rect width="240" height="160" rx="20" fill="#0C1528"/>
    <circle cx="120" cy="72" r="42" fill="#111E33" stroke="#3B82F6" stroke-width="2.5"/>
    <rect x="96" y="54" width="48" height="32" rx="10" fill="#080F1E" stroke="#38BDF8" stroke-width="2"/>
    <circle cx="110" cy="70" r="4.5" fill="#38BDF8"/>
    <circle cx="130" cy="70" r="4.5" fill="#38BDF8"/>
    <path d="M112 79Q120 84 128 79" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
    <line x1="120" y1="30" x2="120" y2="20" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="120" cy="17" r="4" fill="#38BDF8"/>
    <text x="120" y="138" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#F8FAFC">CampusBot by CollabX</text>
  </svg>`
);

// 8 Bespoke Department Cover Artworks (16:9 banner)
const departmentCovers = [
  {
    slug: 'gym',
    title: 'FITNESS & STRENGTH',
    subtitle: 'GYM DEPARTMENT',
    c1: '#064E3B',
    c2: '#0F172A',
    accent: '#10B981',
    art: `
      <g transform="translate(275,90)" stroke="#10B981" stroke-width="4" fill="none">
        <line x1="-80" y1="0" x2="80" y2="0" stroke="#A7F3D0" stroke-width="6" stroke-linecap="round"/>
        <rect x="-72" y="-32" width="16" height="64" rx="4" fill="#10B981" fill-opacity="0.25"/>
        <rect x="-52" y="-22" width="12" height="44" rx="3" fill="#34D399" fill-opacity="0.35"/>
        <rect x="40" y="-22" width="12" height="44" rx="3" fill="#34D399" fill-opacity="0.35"/>
        <rect x="56" y="-32" width="16" height="64" rx="4" fill="#10B981" fill-opacity="0.25"/>
      </g>
    `,
  },
  {
    slug: 'library',
    title: 'ACADEMIC ARCHIVE',
    subtitle: 'CENTRAL LIBRARY',
    c1: '#1E3A8A',
    c2: '#0F172A',
    accent: '#3B82F6',
    art: `
      <g transform="translate(280,92)">
        <rect x="-66" y="-42" width="22" height="84" rx="3" fill="#3B82F6" fill-opacity="0.3" stroke="#60A5FA" stroke-width="2"/>
        <rect x="-38" y="-50" width="24" height="92" rx="3" fill="#38BDF8" fill-opacity="0.25" stroke="#38BDF8" stroke-width="2"/>
        <rect x="-8" y="-36" width="22" height="78" rx="3" fill="#2563EB" fill-opacity="0.35" stroke="#93C5FD" stroke-width="2"/>
        <rect x="20" y="-44" width="24" height="86" rx="3" fill="#1D4ED8" fill-opacity="0.35" stroke="#60A5FA" stroke-width="2" transform="rotate(8 32 0)"/>
        <line x1="-80" y1="45" x2="72" y2="45" stroke="#93C5FD" stroke-width="3" stroke-linecap="round"/>
      </g>
    `,
  },
  {
    slug: 'sports',
    title: 'ATHLETICS & ARENA',
    subtitle: 'SPORTS DEPARTMENT',
    c1: '#78350F',
    c2: '#0F172A',
    accent: '#F59E0B',
    art: `
      <g transform="translate(280,92)">
        <circle cx="-26" cy="4" r="34" fill="#F59E0B" fill-opacity="0.2" stroke="#FBBF24" stroke-width="2.5"/>
        <polygon points="-26,-12 -14,-2 -19,12 -33,12 -38,-2" fill="#FBBF24" fill-opacity="0.5"/>
        <path d="M22 -34 L54 -34 L48 6 C46 22 30 22 28 6 Z" fill="#F59E0B" fill-opacity="0.28" stroke="#FDE68A" stroke-width="2.5"/>
        <rect x="33" y="18" width="10" height="16" fill="#FBBF24"/>
        <rect x="22" y="34" width="32" height="7" rx="3" fill="#FBBF24"/>
      </g>
    `,
  },
  {
    slug: 'computer-lab',
    title: 'COMPUTING SYSTEMS',
    subtitle: 'COMPUTER LAB',
    c1: '#0C4A6E',
    c2: '#0F172A',
    accent: '#38BDF8',
    art: `
      <g transform="translate(275,88)">
        <rect x="-56" y="-40" width="112" height="68" rx="8" fill="#080F1E" stroke="#38BDF8" stroke-width="2.5"/>
        <path d="M-36 -16 L-20 -4 L-36 8" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="-10" y1="8" x2="18" y2="8" stroke="#7DD3FC" stroke-width="3" stroke-linecap="round"/>
        <rect x="-12" y="28" width="24" height="10" fill="#38BDF8" fill-opacity="0.5"/>
        <rect x="-32" y="38" width="64" height="6" rx="3" fill="#38BDF8"/>
      </g>
    `,
  },
  {
    slug: 'electronic-lab',
    title: 'CIRCUITS & EMBEDDED',
    subtitle: 'ELECTRONIC LAB',
    c1: '#4C1D95',
    c2: '#0F172A',
    accent: '#8B5CF6',
    art: `
      <g transform="translate(280,90)">
        <rect x="-32" y="-32" width="64" height="64" rx="8" fill="#8B5CF6" fill-opacity="0.25" stroke="#C4B5FD" stroke-width="2.5"/>
        <rect x="-16" y="-16" width="32" height="32" rx="4" fill="#A78BFA" fill-opacity="0.45"/>
        <path d="M-52 -16 H-32 M-52 0 H-32 M-52 16 H-32 M32 -16 H52 M32 0 H52 M32 16 H52 M-16 -52 V-32 M0 -52 V-32 M16 -52 V-32 M-16 32 V52 M0 32 V52 M16 32 V52" stroke="#DDD6FE" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    `,
  },
  {
    slug: 'hostel',
    title: 'STUDENT RESIDENCE',
    subtitle: 'HOSTEL FACILITIES',
    c1: '#831843',
    c2: '#0F172A',
    accent: '#EC4899',
    art: `
      <g transform="translate(280,92)">
        <rect x="-48" y="-44" width="96" height="88" rx="6" fill="#EC4899" fill-opacity="0.2" stroke="#F472B6" stroke-width="2.5"/>
        <rect x="-30" y="-28" width="18" height="18" rx="2" fill="#FBCFE8" fill-opacity="0.45"/>
        <rect x="12" y="-28" width="18" height="18" rx="2" fill="#FBCFE8" fill-opacity="0.45"/>
        <rect x="-30" y="-2" width="18" height="18" rx="2" fill="#FBCFE8" fill-opacity="0.45"/>
        <rect x="12" y="-2" width="18" height="18" rx="2" fill="#FBCFE8" fill-opacity="0.45"/>
        <rect x="-10" y="22" width="20" height="22" rx="2" fill="#F472B6" fill-opacity="0.6"/>
      </g>
    `,
  },
  {
    slug: 'canteen',
    title: 'DINING & HOSPITALITY',
    subtitle: 'CAMPUS CANTEEN',
    c1: '#7C2D12',
    c2: '#0F172A',
    accent: '#F97316',
    art: `
      <g transform="translate(280,90)">
        <circle cx="0" cy="0" r="38" fill="#F97316" fill-opacity="0.18" stroke="#FB923C" stroke-width="2.5"/>
        <circle cx="0" cy="0" r="24" fill="none" stroke="#FDBA74" stroke-width="1.8" stroke-dasharray="4 4"/>
        <path d="M-56 -28 V-4 M-62 -28 V-8 M-50 -28 V-8 M-56 -4 V32" stroke="#FDBA74" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M54 -28 V32 M54 -28 C64 -20 64 -2 54 2" stroke="#FDBA74" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    `,
  },
  {
    slug: 'stationery',
    title: 'ACADEMIC SUPPLIES',
    subtitle: 'STATIONERY STORE',
    c1: '#134E4A',
    c2: '#0F172A',
    accent: '#14B8A6',
    art: `
      <g transform="translate(280,90)">
        <rect x="-36" y="-40" width="52" height="76" rx="6" fill="#14B8A6" fill-opacity="0.22" stroke="#5EEAD4" stroke-width="2.5"/>
        <line x1="-22" y1="-16" x2="4" y2="-16" stroke="#99F6E4" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="-22" y1="-2" x2="4" y2="-2" stroke="#99F6E4" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="-22" y1="12" x2="-4" y2="12" stroke="#99F6E4" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M26 -30 L42 -30 L42 26 L34 38 L26 26 Z" fill="#2DD4BF" fill-opacity="0.45" stroke="#99F6E4" stroke-width="2"/>
      </g>
    `,
  },
];

for (const d of departmentCovers) {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180" fill="none">
  <defs>
    <linearGradient id="bg-${d.slug}" x1="0" y1="0" x2="400" y2="180" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${d.c1}"/>
      <stop offset="100%" stop-color="${d.c2}"/>
    </linearGradient>
    <pattern id="grid-${d.slug}" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${d.accent}" stroke-opacity="0.09" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="400" height="180" fill="url(#bg-${d.slug})"/>
  <rect width="400" height="180" fill="url(#grid-${d.slug})"/>
  <circle cx="340" cy="30" r="90" fill="${d.accent}" fill-opacity="0.12"/>
  ${d.art}
  <rect x="24" y="28" width="110" height="22" rx="11" fill="${d.accent}" fill-opacity="0.2" stroke="${d.accent}" stroke-opacity="0.5"/>
  <text x="79" y="42.5" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="9" font-weight="700" letter-spacing="1" fill="#F8FAFC">${d.subtitle}</text>
  <text x="24" y="88" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="800" fill="#F8FAFC">${d.title}</text>
  <text x="24" y="112" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="500" fill="#CBD5E1">CollabX Smart Campus</text>
  <line x1="24" y1="138" x2="112" y2="138" stroke="${d.accent}" stroke-width="3" stroke-linecap="round"/>
</svg>`;
  writeAsset(`departments/${d.slug}/cover.svg`, svg);
}

// Helper to wrap any square product SVG illustration
const wrapProductSvg = ({ id, bg1, bg2, accent, badge, label, art }) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none">
  <defs>
    <linearGradient id="pbg-${id}" x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" rx="24" fill="url(#pbg-${id})"/>
  <rect width="256" height="256" rx="24" fill="url(#glow-${id})"/>
  <circle cx="128" cy="116" r="78" fill="#080F1E" fill-opacity="0.35" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5"/>
  <g transform="translate(128,116)">
    ${art}
  </g>
  <rect x="18" y="16" width="70" height="22" rx="11" fill="#080F1E" fill-opacity="0.72" stroke="${accent}" stroke-opacity="0.55"/>
  <text x="53" y="30.5" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700" fill="#F8FAFC">${badge}</text>
  <text x="128" y="226" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="700" fill="#F8FAFC">${label}</text>
</svg>`;

// Helper for subject-specific Library Book Cover SVG
const bookCoverSvg = ({ id, code, title1, title2, accent, bg1, bg2, motif }) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none">
  <defs>
    <linearGradient id="bk-${id}" x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="24" fill="#0C1528"/>
  <rect x="52" y="24" width="152" height="208" rx="10" fill="url(#bk-${id})" stroke="${accent}" stroke-width="2"/>
  <rect x="52" y="24" width="18" height="208" rx="4" fill="#080F1E" fill-opacity="0.45"/>
  <line x1="70" y1="24" x2="70" y2="232" stroke="${accent}" stroke-opacity="0.5" stroke-width="1.5"/>
  <rect x="82" y="40" width="58" height="20" rx="6" fill="#080F1E" fill-opacity="0.6" stroke="${accent}" stroke-opacity="0.6"/>
  <text x="111" y="53.5" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" fill="#F8FAFC">${code}</text>
  <g transform="translate(136,120)">${motif}</g>
  <text x="136" y="182" text-anchor="middle" font-family="Inter, sans-serif" font-size="12.5" font-weight="800" fill="#F8FAFC">${title1}</text>
  <text x="136" y="199" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="#CBD5E1">${title2}</text>
  <rect x="86" y="212" width="100" height="3" rx="1.5" fill="${accent}"/>
</svg>`;

const products = [
  // GYM (10)
  {
    dept: 'gym', file: 'dumbbells.svg', id: 'gym1', badge: 'GYM-001', label: 'Dumbbells',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#10B981',
    art: `<rect x="-46" y="-8" width="92" height="16" rx="5" fill="#94A3B8"/>
          <polygon points="-56,-26 -36,-26 -28,-12 -28,12 -36,26 -56,26 -64,12 -64,-12" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <polygon points="36,-26 56,-26 64,-12 64,12 56,26 36,26 28,12 28,-12" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>`,
  },
  {
    dept: 'gym', file: 'barbells.svg', id: 'gym2', badge: 'GYM-002', label: 'Barbells',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#34D399',
    art: `<rect x="-74" y="-4" width="148" height="8" rx="4" fill="#E2E8F0"/>
          <rect x="-64" y="-30" width="12" height="60" rx="3" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <rect x="-48" y="-22" width="10" height="44" rx="2" fill="#059669"/>
          <rect x="52" y="-30" width="12" height="60" rx="3" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <rect x="38" y="-22" width="10" height="44" rx="2" fill="#059669"/>`,
  },
  {
    dept: 'gym', file: 'weight-plates.svg', id: 'gym3', badge: 'GYM-003', label: 'Weight Plates',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#10B981',
    art: `<circle cx="-14" cy="4" r="42" fill="#059669" stroke="#A7F3D0" stroke-width="3"/>
          <circle cx="-14" cy="4" r="12" fill="#080F1E" stroke="#A7F3D0" stroke-width="2"/>
          <circle cx="24" cy="-10" r="32" fill="#10B981" fill-opacity="0.85" stroke="#ECFDF5" stroke-width="2.5"/>
          <circle cx="24" cy="-10" r="9" fill="#080F1E"/>
          <text x="24" y="13" text-anchor="middle" font-family="Inter" font-size="10" font-weight="800" fill="#ECFDF5">20KG</text>`,
  },
  {
    dept: 'gym', file: 'gym-bench.svg', id: 'gym4', badge: 'GYM-004', label: 'Gym Bench',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#10B981',
    art: `<path d="M-54 10 L10 10 L48 -24 L58 -14 L18 22 L-54 22 Z" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <line x1="-38" y1="22" x2="-46" y2="48" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
          <line x1="22" y1="18" x2="32" y2="48" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
          <line x1="-54" y1="48" x2="42" y2="48" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    dept: 'gym', file: 'treadmill.svg', id: 'gym5', badge: 'GYM-005', label: 'Treadmill',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#34D399',
    art: `<path d="M-56 36 L44 26 L52 38 L-56 46 Z" fill="#334155" stroke="#10B981" stroke-width="2"/>
          <line x1="34" y1="28" x2="48" y2="-36" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>
          <rect x="20" y="-48" width="38" height="20" rx="5" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <path d="M-40 20 L10 14" stroke="#34D399" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>`,
  },
  {
    dept: 'gym', file: 'exercise-cycle.svg', id: 'gym6', badge: 'GYM-006', label: 'Exercise Cycle',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#10B981',
    art: `<circle cx="-26" cy="24" r="22" fill="#059669" fill-opacity="0.35" stroke="#34D399" stroke-width="4"/>
          <path d="M-26 24 L8 -10 L32 -36 M8 -10 L-22 -22" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>
          <rect x="-34" y="-28" width="22" height="8" rx="4" fill="#10B981"/>
          <rect x="24" y="-44" width="20" height="12" rx="3" fill="#34D399"/>
          <line x1="-46" y1="46" x2="42" y2="46" stroke="#64748B" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    dept: 'gym', file: 'yoga-mat.svg', id: 'gym7', badge: 'GYM-007', label: 'Yoga Mat',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#34D399',
    art: `<path d="M-52 24 L24 -24 L56 -6 L-20 42 Z" fill="#10B981" fill-opacity="0.4" stroke="#6EE7B7" stroke-width="2.5"/>
          <ellipse cx="-36" cy="33" rx="12" ry="18" transform="rotate(-32 -36 33)" fill="#059669" stroke="#A7F3D0" stroke-width="2.5"/>
          <ellipse cx="-36" cy="33" rx="5" ry="8" transform="rotate(-32 -36 33)" fill="#080F1E"/>`,
  },
  {
    dept: 'gym', file: 'resistance-bands.svg', id: 'gym8', badge: 'GYM-008', label: 'Resistance Bands',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#10B981',
    art: `<ellipse cx="-8" cy="4" rx="42" ry="20" transform="rotate(-18 -8 4)" stroke="#10B981" stroke-width="8" fill="none"/>
          <ellipse cx="10" cy="-4" rx="38" ry="18" transform="rotate(15 10 -4)" stroke="#38BDF8" stroke-width="7" fill="none"/>
          <ellipse cx="0" cy="12" rx="34" ry="16" stroke="#F59E0B" stroke-width="6" fill="none"/>`,
  },
  {
    dept: 'gym', file: 'skipping-rope.svg', id: 'gym9', badge: 'GYM-009', label: 'Skipping Rope',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#34D399',
    art: `<rect x="-46" y="-28" width="12" height="32" rx="4" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <rect x="34" y="-28" width="12" height="32" rx="4" fill="#10B981" stroke="#A7F3D0" stroke-width="2"/>
          <path d="M-40 4 C-40 52, 40 52, 40 4" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  {
    dept: 'gym', file: 'kettlebells.svg', id: 'gym10', badge: 'GYM-010', label: 'Kettlebells',
    bg1: '#064E3B', bg2: '#0B1324', accent: '#10B981',
    art: `<path d="M-24 -12 C-24 -40, 24 -40, 24 -12" stroke="#A7F3D0" stroke-width="9" stroke-linecap="round" fill="none"/>
          <circle cx="0" cy="14" r="34" fill="#059669" stroke="#6EE7B7" stroke-width="2.5"/>
          <rect x="-24" y="42" width="48" height="8" rx="4" fill="#047857"/>
          <text x="0" y="20" text-anchor="middle" font-family="Inter" font-size="14" font-weight="800" fill="#ECFDF5">16KG</text>`,
  },

  // LIBRARY (10 subject-specific book covers!)
  {
    dept: 'library', file: 'engineering-mathematics.svg', isBook: true, id: 'lib1', code: 'LIB-001',
    title1: 'Engineering', title2: 'Mathematics', bg1: '#1E3A8A', bg2: '#0F172A', accent: '#3B82F6',
    motif: `<text x="0" y="6" text-anchor="middle" font-family="Georgia, serif" font-size="38" font-weight="700" fill="#93C5FD">∫ Σ π</text>
            <path d="M-36 22 Q-12 2 0 18 T36 10" stroke="#38BDF8" stroke-width="2.5" fill="none"/>`,
  },
  {
    dept: 'library', file: 'data-structures.svg', isBook: true, id: 'lib2', code: 'LIB-002',
    title1: 'Data', title2: 'Structures', bg1: '#1D4ED8', bg2: '#0F172A', accent: '#38BDF8',
    motif: `<circle cx="0" cy="-22" r="9" fill="#38BDF8"/>
            <circle cx="-26" cy="8" r="8" fill="#60A5FA"/>
            <circle cx="26" cy="8" r="8" fill="#60A5FA"/>
            <circle cx="-40" cy="34" r="6" fill="#93C5FD"/>
            <circle cx="-12" cy="34" r="6" fill="#93C5FD"/>
            <line x1="0" y1="-13" x2="-26" y2="0" stroke="#BAE6FD" stroke-width="2"/>
            <line x1="0" y1="-13" x2="26" y2="0" stroke="#BAE6FD" stroke-width="2"/>
            <line x1="-26" y1="16" x2="-40" y2="28" stroke="#BAE6FD" stroke-width="2"/>
            <line x1="-26" y1="16" x2="-12" y2="28" stroke="#BAE6FD" stroke-width="2"/>`,
  },
  {
    dept: 'library', file: 'database-management-systems.svg', isBook: true, id: 'lib3', code: 'LIB-003',
    title1: 'Database', title2: 'Systems', bg1: '#312E81', bg2: '#0F172A', accent: '#818CF8',
    motif: `<ellipse cx="0" cy="-20" rx="30" ry="10" fill="#6366F1" stroke="#C7D2FE" stroke-width="2"/>
            <path d="M-30 -20 V20 C-30 28, 30 28, 30 20 V-20" fill="#4F46E5" fill-opacity="0.45" stroke="#C7D2FE" stroke-width="2"/>
            <path d="M-30 0 C-30 8, 30 8, 30 0" stroke="#C7D2FE" stroke-width="2" fill="none"/>`,
  },
  {
    dept: 'library', file: 'operating-systems.svg', isBook: true, id: 'lib4', code: 'LIB-004',
    title1: 'Operating', title2: 'Systems', bg1: '#0F766E', bg2: '#0F172A', accent: '#2DD4BF',
    motif: `<rect x="-24" y="-24" width="48" height="48" rx="8" fill="#14B8A6" fill-opacity="0.25" stroke="#5EEAD4" stroke-width="2.5"/>
            <circle cx="0" cy="0" r="11" stroke="#99F6E4" stroke-width="3"/>
            <path d="M0 -18 V-11 M0 11 V18 M-18 0 H-11 M11 0 H18" stroke="#99F6E4" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    dept: 'library', file: 'java-programming.svg', isBook: true, id: 'lib5', code: 'LIB-005',
    title1: 'Java', title2: 'Programming', bg1: '#9A3412', bg2: '#0F172A', accent: '#FB923C',
    motif: `<rect x="-22" y="-6" width="44" height="32" rx="8" fill="#F97316" fill-opacity="0.35" stroke="#FDBA74" stroke-width="2.5"/>
            <path d="M22 0 C34 0 34 18 22 18" stroke="#FDBA74" stroke-width="2.5" fill="none"/>
            <path d="M-8 -16 Q-12 -26 -4 -34 M8 -16 Q4 -26 12 -34" stroke="#FED7AA" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  {
    dept: 'library', file: 'python-programming.svg', isBook: true, id: 'lib6', code: 'LIB-006',
    title1: 'Python', title2: 'Programming', bg1: '#1E40AF', bg2: '#0F172A', accent: '#FACC15',
    motif: `<rect x="-26" y="-24" width="32" height="22" rx="8" fill="#3B82F6" stroke="#93C5FD" stroke-width="2"/>
            <rect x="-6" y="-2" width="32" height="22" rx="8" fill="#EAB308" stroke="#FEF08A" stroke-width="2"/>
            <circle cx="-14" cy="-14" r="3" fill="#FFFFFF"/>
            <circle cx="14" cy="10" r="3" fill="#0F172A"/>`,
  },
  {
    dept: 'library', file: 'computer-networks.svg', isBook: true, id: 'lib7', code: 'LIB-007',
    title1: 'Computer', title2: 'Networks', bg1: '#0369A1', bg2: '#0F172A', accent: '#38BDF8',
    motif: `<circle cx="0" cy="-22" r="8" fill="#38BDF8"/>
            <circle cx="-26" cy="18" r="8" fill="#38BDF8"/>
            <circle cx="26" cy="18" r="8" fill="#38BDF8"/>
            <line x1="0" y1="-22" x2="-26" y2="18" stroke="#BAE6FD" stroke-width="2"/>
            <line x1="0" y1="-22" x2="26" y2="18" stroke="#BAE6FD" stroke-width="2"/>
            <line x1="-26" y1="18" x2="26" y2="18" stroke="#BAE6FD" stroke-width="2"/>`,
  },
  {
    dept: 'library', file: 'engineering-physics.svg', isBook: true, id: 'lib8', code: 'LIB-008',
    title1: 'Engineering', title2: 'Physics', bg1: '#4338CA', bg2: '#0F172A', accent: '#A78BFA',
    motif: `<ellipse cx="0" cy="0" rx="34" ry="12" transform="rotate(35)" stroke="#C4B5FD" stroke-width="2" fill="none"/>
            <ellipse cx="0" cy="0" rx="34" ry="12" transform="rotate(-35)" stroke="#38BDF8" stroke-width="2" fill="none"/>
            <circle cx="0" cy="0" r="6" fill="#FDE047"/>`,
  },
  {
    dept: 'library', file: 'reference-books.svg', isBook: true, id: 'lib9', code: 'LIB-009',
    title1: 'Reference', title2: 'Compendium', bg1: '#3730A3', bg2: '#0F172A', accent: '#60A5FA',
    motif: `<rect x="-30" y="-22" width="16" height="52" rx="2" fill="#3B82F6" stroke="#BFDBFE" stroke-width="1.5"/>
            <rect x="-10" y="-28" width="18" height="58" rx="2" fill="#6366F1" stroke="#BFDBFE" stroke-width="1.5"/>
            <rect x="12" y="-18" width="16" height="48" rx="2" fill="#2563EB" stroke="#BFDBFE" stroke-width="1.5"/>`,
  },
  {
    dept: 'library', file: 'technical-journals.svg', isBook: true, id: 'lib10', code: 'LIB-010',
    title1: 'Technical', title2: 'Journals', bg1: '#1E293B', bg2: '#0F172A', accent: '#38BDF8',
    motif: `<rect x="-28" y="-26" width="56" height="54" rx="4" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
            <line x1="-18" y1="-12" x2="18" y2="-12" stroke="#38BDF8" stroke-width="3"/>
            <line x1="-18" y1="0" x2="18" y2="0" stroke="#94A3B8" stroke-width="2"/>
            <line x1="-18" y1="10" x2="10" y2="10" stroke="#94A3B8" stroke-width="2"/>`,
  },

  // SPORTS (10)
  {
    dept: 'sports', file: 'football.svg', id: 'spt1', badge: 'SPT-001', label: 'Football',
    bg1: '#78350F', bg2: '#0B1324', accent: '#F59E0B',
    art: `<circle cx="0" cy="0" r="46" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2.5"/>
          <polygon points="0,-16 15,-5 9,13 -9,13 -15,-5" fill="#1E293B"/>
          <path d="M0 -16 V-46 M15 -5 L42 -14 M9 13 L28 36 M-9 13 L-28 36 M-15 -5 L-42 -14" stroke="#1E293B" stroke-width="2.5"/>`,
  },
  {
    dept: 'sports', file: 'basketball.svg', id: 'spt2', badge: 'SPT-002', label: 'Basketball',
    bg1: '#78350F', bg2: '#0B1324', accent: '#F97316',
    art: `<circle cx="0" cy="0" r="46" fill="#EA580C" stroke="#FDBA74" stroke-width="2.5"/>
          <line x1="-46" y1="0" x2="46" y2="0" stroke="#1E293B" stroke-width="2.5"/>
          <line x1="0" y1="-46" x2="0" y2="46" stroke="#1E293B" stroke-width="2.5"/>
          <path d="M-32 -32 Q0 0 -32 32 M32 -32 Q0 0 32 32" stroke="#1E293B" stroke-width="2.5" fill="none"/>`,
  },
  {
    dept: 'sports', file: 'cricket-bat.svg', id: 'spt3', badge: 'SPT-003', label: 'Cricket Bat',
    bg1: '#78350F', bg2: '#0B1324', accent: '#F59E0B',
    art: `<g transform="rotate(28)">
            <rect x="-12" y="-14" width="24" height="58" rx="4" fill="#FDE68A" stroke="#F59E0B" stroke-width="2"/>
            <rect x="-4" y="-48" width="8" height="34" rx="3" fill="#1E293B" stroke="#F59E0B" stroke-width="1.5"/>
          </g>`,
  },
  {
    dept: 'sports', file: 'cricket-ball.svg', id: 'spt4', badge: 'SPT-004', label: 'Cricket Ball',
    bg1: '#7F1D1D', bg2: '#0B1324', accent: '#EF4444',
    art: `<circle cx="0" cy="0" r="40" fill="#B91C1C" stroke="#FCA5A5" stroke-width="2.5"/>
          <path d="M-26 -30 Q0 0 -26 30" stroke="#F8FAFC" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>
          <path d="M-18 -34 Q8 0 -18 34" stroke="#F8FAFC" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>`,
  },
  {
    dept: 'sports', file: 'badminton-racket.svg', id: 'spt5', badge: 'SPT-005', label: 'Badminton Racket',
    bg1: '#78350F', bg2: '#0B1324', accent: '#FBBF24',
    art: `<g transform="rotate(-30)">
            <ellipse cx="0" cy="-20" rx="24" ry="30" fill="#F59E0B" fill-opacity="0.12" stroke="#FDE68A" stroke-width="3"/>
            <line x1="-14" y1="-44" x2="-14" y2="4" stroke="#94A3B8" stroke-width="1"/>
            <line x1="0" y1="-50" x2="0" y2="10" stroke="#94A3B8" stroke-width="1"/>
            <line x1="14" y1="-44" x2="14" y2="4" stroke="#94A3B8" stroke-width="1"/>
            <line x1="-22" y1="-20" x2="22" y2="-20" stroke="#94A3B8" stroke-width="1"/>
            <line x1="0" y1="10" x2="0" y2="42" stroke="#CBD5E1" stroke-width="4"/>
            <rect x="-4" y="40" width="8" height="20" rx="2" fill="#F59E0B"/>
          </g>`,
  },
  {
    dept: 'sports', file: 'shuttlecock.svg', id: 'spt6', badge: 'SPT-006', label: 'Shuttlecock',
    bg1: '#78350F', bg2: '#0B1324', accent: '#FBBF24',
    art: `<path d="M-28 -34 L-12 18 L12 18 L28 -34 Z" fill="#F8FAFC" fill-opacity="0.85" stroke="#CBD5E1" stroke-width="2"/>
          <line x1="-16" y1="-34" x2="-6" y2="18" stroke="#94A3B8" stroke-width="1.5"/>
          <line x1="0" y1="-34" x2="0" y2="18" stroke="#94A3B8" stroke-width="1.5"/>
          <line x1="16" y1="-34" x2="6" y2="18" stroke="#94A3B8" stroke-width="1.5"/>
          <path d="M-12 18 C-12 36, 12 36, 12 18 Z" fill="#F59E0B" stroke="#FDE68A" stroke-width="2"/>`,
  },
  {
    dept: 'sports', file: 'volleyball.svg', id: 'spt7', badge: 'SPT-007', label: 'Volleyball',
    bg1: '#78350F', bg2: '#0B1324', accent: '#38BDF8',
    art: `<circle cx="0" cy="0" r="44" fill="#F8FAFC" stroke="#F59E0B" stroke-width="2.5"/>
          <path d="M-38 -20 Q0 -4 38 -20 M-40 16 Q0 0 40 16 M0 -44 Q-16 0 0 44" stroke="#2563EB" stroke-width="3" fill="none"/>`,
  },
  {
    dept: 'sports', file: 'tennis-racket.svg', id: 'spt8', badge: 'SPT-008', label: 'Tennis Racket',
    bg1: '#365314', bg2: '#0B1324', accent: '#A3E635',
    art: `<g transform="rotate(28)">
            <ellipse cx="0" cy="-20" rx="26" ry="32" fill="#84CC16" fill-opacity="0.18" stroke="#BEF264" stroke-width="4"/>
            <line x1="0" y1="12" x2="0" y2="54" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
            <circle cx="28" cy="10" r="11" fill="#A3E635" stroke="#ECFCCB" stroke-width="1.5"/>
          </g>`,
  },
  {
    dept: 'sports', file: 'sports-cones.svg', id: 'spt9', badge: 'SPT-009', label: 'Sports Cones',
    bg1: '#78350F', bg2: '#0B1324', accent: '#F97316',
    art: `<polygon points="0,-38 -26,30 26,30" fill="#F97316" stroke="#FDBA74" stroke-width="2"/>
          <polygon points="-9,-14 9,-14 14,0 -14,0" fill="#F8FAFC"/>
          <rect x="-34" y="30" width="68" height="10" rx="3" fill="#EA580C"/>`,
  },
  {
    dept: 'sports', file: 'sports-practice-equipment.svg', id: 'spt10', badge: 'SPT-010', label: 'Practice Kit',
    bg1: '#78350F', bg2: '#0B1324', accent: '#F59E0B',
    art: `<rect x="-44" y="-26" width="88" height="52" rx="4" fill="none" stroke="#FBBF24" stroke-width="4"/>
          <line x1="-16" y1="-26" x2="-16" y2="26" stroke="#FBBF24" stroke-width="4"/>
          <line x1="16" y1="-26" x2="16" y2="26" stroke="#FBBF24" stroke-width="4"/>
          <circle cx="-30" cy="0" r="7" fill="#38BDF8"/>
          <circle cx="30" cy="0" r="7" fill="#10B981"/>`,
  },

  // COMPUTER LAB (10)
  {
    dept: 'computer-lab', file: 'desktop-computer.svg', id: 'cmp1', badge: 'CMP-001', label: 'Desktop Computer',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-54" y="-34" width="76" height="52" rx="5" fill="#080F1E" stroke="#38BDF8" stroke-width="2.5"/>
          <rect x="-24" y="18" width="16" height="12" fill="#38BDF8"/>
          <rect x="-36" y="30" width="40" height="5" rx="2" fill="#7DD3FC"/>
          <rect x="30" y="-34" width="28" height="68" rx="4" fill="#1E293B" stroke="#38BDF8" stroke-width="2"/>
          <circle cx="44" cy="-18" r="3.5" fill="#10B981"/>`,
  },
  {
    dept: 'computer-lab', file: 'monitor.svg', id: 'cmp2', badge: 'CMP-002', label: 'FHD Monitor',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-56" y="-36" width="112" height="66" rx="6" fill="#080F1E" stroke="#38BDF8" stroke-width="3"/>
          <rect x="-46" y="-26" width="92" height="46" rx="2" fill="#0F172A"/>
          <line x1="-34" y1="-12" x2="16" y2="-12" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
          <line x1="-34" y1="0" x2="30" y2="0" stroke="#60A5FA" stroke-width="3" stroke-linecap="round"/>
          <rect x="-10" y="30" width="20" height="12" fill="#38BDF8"/>
          <rect x="-28" y="42" width="56" height="5" rx="2.5" fill="#7DD3FC"/>`,
  },
  {
    dept: 'computer-lab', file: 'keyboard.svg', id: 'cmp3', badge: 'CMP-003', label: 'Keyboard',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-58" y="-24" width="116" height="48" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="2.5"/>
          <rect x="-48" y="-14" width="14" height="10" rx="2" fill="#38BDF8"/>
          <rect x="-30" y="-14" width="14" height="10" rx="2" fill="#475569"/>
          <rect x="-12" y="-14" width="14" height="10" rx="2" fill="#475569"/>
          <rect x="6" y="-14" width="14" height="10" rx="2" fill="#475569"/>
          <rect x="24" y="-14" width="24" height="10" rx="2" fill="#38BDF8"/>
          <rect x="-32" y="4" width="64" height="10" rx="2" fill="#64748B"/>`,
  },
  {
    dept: 'computer-lab', file: 'mouse.svg', id: 'cmp4', badge: 'CMP-004', label: 'Optical Mouse',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-26" y="-36" width="52" height="76" rx="26" fill="#1E293B" stroke="#38BDF8" stroke-width="2.5"/>
          <line x1="0" y1="-36" x2="0" y2="-4" stroke="#38BDF8" stroke-width="2"/>
          <line x1="-26" y1="-4" x2="26" y2="-4" stroke="#38BDF8" stroke-width="2"/>
          <rect x="-4" y="-24" width="8" height="14" rx="4" fill="#38BDF8"/>`,
  },
  {
    dept: 'computer-lab', file: 'headphones.svg', id: 'cmp5', badge: 'CMP-005', label: 'Headphones',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<path d="M-38 8 C-38 -42, 38 -42, 38 8" stroke="#38BDF8" stroke-width="6" fill="none" stroke-linecap="round"/>
          <rect x="-48" y="0" width="18" height="34" rx="8" fill="#1E293B" stroke="#7DD3FC" stroke-width="2.5"/>
          <rect x="30" y="0" width="18" height="34" rx="8" fill="#1E293B" stroke="#7DD3FC" stroke-width="2.5"/>`,
  },
  {
    dept: 'computer-lab', file: 'wifi-router.svg', id: 'cmp6', badge: 'CMP-006', label: 'Wi-Fi Router',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-52" y="10" width="104" height="24" rx="6" fill="#1E293B" stroke="#38BDF8" stroke-width="2.5"/>
          <line x1="-32" y1="10" x2="-38" y2="-30" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
          <line x1="32" y1="10" x2="38" y2="-30" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
          <path d="M-16 -14 Q0 -26 16 -14 M-10 -6 Q0 -14 10 -6" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" fill="none"/>
          <circle cx="-26" cy="22" r="3" fill="#10B981"/><circle cx="-14" cy="22" r="3" fill="#38BDF8"/>`,
  },
  {
    dept: 'computer-lab', file: 'lan-cable.svg', id: 'cmp7', badge: 'CMP-007', label: 'Cat6 LAN Cable',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<path d="M-36 30 C-56 -20, 56 -20, 36 30" stroke="#38BDF8" stroke-width="6" fill="none" stroke-linecap="round"/>
          <rect x="-46" y="24" width="18" height="20" rx="3" fill="#F59E0B" stroke="#FDE68A" stroke-width="1.5"/>
          <rect x="28" y="24" width="18" height="20" rx="3" fill="#F59E0B" stroke="#FDE68A" stroke-width="1.5"/>`,
  },
  {
    dept: 'computer-lab', file: 'projector.svg', id: 'cmp8', badge: 'CMP-008', label: 'HD Projector',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-50" y="-16" width="100" height="40" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="2.5"/>
          <circle cx="16" cy="4" r="14" fill="#080F1E" stroke="#7DD3FC" stroke-width="3"/>
          <circle cx="16" cy="4" r="6" fill="#38BDF8"/>
          <polygon points="30,-6 62,-24 62,32 30,14" fill="#38BDF8" fill-opacity="0.22"/>`,
  },
  {
    dept: 'computer-lab', file: 'ups.svg', id: 'cmp9', badge: 'CMP-009', label: 'UPS Backup',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#F59E0B',
    art: `<rect x="-30" y="-42" width="60" height="84" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="2.5"/>
          <polygon points="4,-22 -10,2 2,2 -4,24 12,-2 0,-2" fill="#F59E0B"/>`,
  },
  {
    dept: 'computer-lab', file: 'computer-accessories-kit.svg', id: 'cmp10', badge: 'CMP-010', label: 'Accessories Kit',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-46" y="-30" width="92" height="62" rx="10" fill="#1E293B" stroke="#38BDF8" stroke-width="2.5"/>
          <rect x="-24" y="-12" width="48" height="24" rx="4" fill="#080F1E" stroke="#7DD3FC" stroke-width="1.5"/>
          <circle cx="-10" cy="0" r="4" fill="#38BDF8"/><circle cx="10" cy="0" r="4" fill="#10B981"/>`,
  },

  // ELECTRONIC LAB (10)
  {
    dept: 'electronic-lab', file: 'digital-multimeter.svg', id: 'elc1', badge: 'ELC-001', label: 'Digital Multimeter',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#FACC15',
    art: `<rect x="-30" y="-46" width="60" height="92" rx="10" fill="#F59E0B" stroke="#FDE68A" stroke-width="2.5"/>
          <rect x="-20" y="-36" width="40" height="22" rx="3" fill="#0F172A"/>
          <text x="0" y="-21" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700" fill="#34D399">5.00V</text>
          <circle cx="0" cy="10" r="16" fill="#1E293B" stroke="#FDE68A" stroke-width="2"/>
          <line x1="0" y1="10" x2="10" y2="0" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    dept: 'electronic-lab', file: 'breadboard.svg', id: 'elc2', badge: 'ELC-002', label: 'Breadboard',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#A78BFA',
    art: `<rect x="-54" y="-30" width="108" height="60" rx="6" fill="#F8FAFC" stroke="#C4B5FD" stroke-width="2.5"/>
          <line x1="-46" y1="-22" x2="46" y2="-22" stroke="#EF4444" stroke-width="2"/>
          <line x1="-46" y1="22" x2="46" y2="22" stroke="#3B82F6" stroke-width="2"/>
          <rect x="-46" y="-4" width="92" height="8" fill="#CBD5E1"/>`,
  },
  {
    dept: 'electronic-lab', file: 'resistor-kit.svg', id: 'elc3', badge: 'ELC-003', label: 'Resistor Kit',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#A78BFA',
    art: `<line x1="-58" y1="0" x2="58" y2="0" stroke="#CBD5E1" stroke-width="4"/>
          <rect x="-28" y="-14" width="56" height="28" rx="10" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
          <rect x="-18" y="-14" width="6" height="28" fill="#EF4444"/>
          <rect x="-6" y="-14" width="6" height="28" fill="#8B5CF6"/>
          <rect x="6" y="-14" width="6" height="28" fill="#F59E0B"/>`,
  },
  {
    dept: 'electronic-lab', file: 'capacitor-kit.svg', id: 'elc4', badge: 'ELC-004', label: 'Capacitor Kit',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-22" y="-32" width="44" height="52" rx="6" fill="#2563EB" stroke="#93C5FD" stroke-width="2"/>
          <rect x="-22" y="-32" width="44" height="12" rx="4" fill="#94A3B8"/>
          <line x1="-10" y1="20" x2="-10" y2="44" stroke="#CBD5E1" stroke-width="4"/>
          <line x1="10" y1="20" x2="10" y2="38" stroke="#CBD5E1" stroke-width="4"/>`,
  },
  {
    dept: 'electronic-lab', file: 'ic-components.svg', id: 'elc5', badge: 'ELC-005', label: 'IC Components',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#A78BFA',
    art: `<rect x="-36" y="-24" width="72" height="48" rx="5" fill="#1E293B" stroke="#C4B5FD" stroke-width="2.5"/>
          <path d="M-24 -34 V-24 M-8 -34 V-24 M8 -34 V-24 M24 -34 V-24 M-24 24 V34 M-8 24 V34 M8 24 V34 M24 24 V34" stroke="#E2E8F0" stroke-width="4" stroke-linecap="round"/>
          <text x="0" y="5" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" fill="#A78BFA">NE555</text>`,
  },
  {
    dept: 'electronic-lab', file: 'arduino-board.svg', id: 'elc6', badge: 'ELC-006', label: 'Arduino Board',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#14B8A6',
    art: `<rect x="-50" y="-34" width="100" height="68" rx="6" fill="#0D9488" stroke="#5EEAD4" stroke-width="2.5"/>
          <rect x="-56" y="-14" width="16" height="24" rx="2" fill="#CBD5E1"/>
          <rect x="-12" y="-4" width="44" height="16" rx="2" fill="#1E293B"/>
          <rect x="-30" y="-28" width="68" height="6" fill="#1E293B"/>
          <rect x="-30" y="22" width="68" height="6" fill="#1E293B"/>`,
  },
  {
    dept: 'electronic-lab', file: 'sensor-kit.svg', id: 'elc7', badge: 'ELC-007', label: 'Sensor Kit',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-46" y="-22" width="92" height="44" rx="6" fill="#1D4ED8" stroke="#93C5FD" stroke-width="2"/>
          <circle cx="-22" cy="0" r="15" fill="#CBD5E1" stroke="#0F172A" stroke-width="2"/>
          <circle cx="22" cy="0" r="15" fill="#CBD5E1" stroke="#0F172A" stroke-width="2"/>
          <circle cx="-22" cy="0" r="6" fill="#0F172A"/>
          <circle cx="22" cy="0" r="6" fill="#0F172A"/>`,
  },
  {
    dept: 'electronic-lab', file: 'oscilloscope.svg', id: 'elc8', badge: 'ELC-008', label: 'Oscilloscope',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#A78BFA',
    art: `<rect x="-56" y="-36" width="112" height="72" rx="8" fill="#1E293B" stroke="#C4B5FD" stroke-width="2.5"/>
          <rect x="-46" y="-26" width="64" height="46" rx="4" fill="#080F1E" stroke="#38BDF8" stroke-width="1.5"/>
          <path d="M-42 -3 Q-30 -22 -18 -3 T6 -3 T16 -3" stroke="#10B981" stroke-width="2.5" fill="none"/>
          <circle cx="36" cy="-14" r="6" fill="#A78BFA"/><circle cx="36" cy="8" r="6" fill="#38BDF8"/>`,
  },
  {
    dept: 'electronic-lab', file: 'electronic-components-kit.svg', id: 'elc9', badge: 'ELC-009', label: 'Components Kit',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#A78BFA',
    art: `<rect x="-48" y="-32" width="96" height="64" rx="8" fill="#1E293B" stroke="#A78BFA" stroke-width="2.5"/>
          <circle cx="-22" cy="-8" r="9" fill="#EF4444"/><circle cx="0" cy="-8" r="9" fill="#10B981"/><circle cx="22" cy="-8" r="9" fill="#FACC15"/>
          <rect x="-32" y="12" width="64" height="10" rx="3" fill="#38BDF8"/>`,
  },
  {
    dept: 'electronic-lab', file: 'soldering-practice-kit.svg', id: 'elc10', badge: 'ELC-010', label: 'Soldering Kit',
    bg1: '#4C1D95', bg2: '#0B1324', accent: '#F97316',
    art: `<g transform="rotate(-38)">
            <rect x="-8" y="-6" width="16" height="48" rx="4" fill="#38BDF8" stroke="#BAE6FD" stroke-width="2"/>
            <polygon points="-3,-6 3,-6 0,-46" fill="#CBD5E1"/>
            <circle cx="0" cy="-46" r="4" fill="#F97316"/>
          </g>`,
  },

  // HOSTEL (10)
  {
    dept: 'hostel', file: 'study-table.svg', id: 'hst1', badge: 'HST-001', label: 'Study Table',
    bg1: '#831843', bg2: '#0B1324', accent: '#EC4899',
    art: `<rect x="-54" y="-14" width="108" height="12" rx="3" fill="#F472B6" stroke="#FBCFE8" stroke-width="2"/>
          <rect x="-46" y="-2" width="10" height="42" fill="#94A3B8"/>
          <rect x="36" y="-2" width="10" height="42" fill="#94A3B8"/>
          <rect x="14" y="-2" width="22" height="22" fill="#EC4899" fill-opacity="0.4" stroke="#FBCFE8" stroke-width="1.5"/>`,
  },
  {
    dept: 'hostel', file: 'chair.svg', id: 'hst2', badge: 'HST-002', label: 'Study Chair',
    bg1: '#831843', bg2: '#0B1324', accent: '#EC4899',
    art: `<rect x="-24" y="-42" width="48" height="36" rx="6" fill="#EC4899" fill-opacity="0.4" stroke="#FBCFE8" stroke-width="2"/>
          <rect x="-28" y="4" width="56" height="10" rx="4" fill="#F472B6"/>
          <line x1="0" y1="14" x2="0" y2="38" stroke="#CBD5E1" stroke-width="6"/>
          <line x1="-26" y1="40" x2="26" y2="40" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    dept: 'hostel', file: 'mattress.svg', id: 'hst3', badge: 'HST-003', label: 'Mattress',
    bg1: '#831843', bg2: '#0B1324', accent: '#F472B6',
    art: `<rect x="-54" y="-12" width="108" height="32" rx="8" fill="#F8FAFC" stroke="#F472B6" stroke-width="2.5"/>
          <line x1="-46" y1="4" x2="46" y2="4" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="6 4"/>`,
  },
  {
    dept: 'hostel', file: 'pillow.svg', id: 'hst4', badge: 'HST-004', label: 'Pillow',
    bg1: '#831843', bg2: '#0B1324', accent: '#F472B6',
    art: `<path d="M-44 -18 Q0 -26 44 -18 Q48 0 44 18 Q0 26 -44 18 Q-48 0 -44 -18 Z" fill="#F8FAFC" stroke="#F472B6" stroke-width="2.5"/>`,
  },
  {
    dept: 'hostel', file: 'bedsheet.svg', id: 'hst5', badge: 'HST-005', label: 'Bedsheet',
    bg1: '#831843', bg2: '#0B1324', accent: '#EC4899',
    art: `<rect x="-42" y="-26" width="84" height="52" rx="8" fill="#EC4899" fill-opacity="0.35" stroke="#FBCFE8" stroke-width="2.5"/>
          <line x1="-42" y1="-8" x2="42" y2="-8" stroke="#FBCFE8" stroke-width="2"/>
          <line x1="-42" y1="8" x2="42" y2="8" stroke="#FBCFE8" stroke-width="2"/>`,
  },
  {
    dept: 'hostel', file: 'study-lamp.svg', id: 'hst6', badge: 'HST-006', label: 'Study Lamp',
    bg1: '#831843', bg2: '#0B1324', accent: '#FACC15',
    art: `<polygon points="-16,-36 16,-36 28,-12 -28,-12" fill="#FACC15" stroke="#FEF08A" stroke-width="2"/>
          <path d="M0 -12 C18 0, 18 22, 0 34" stroke="#CBD5E1" stroke-width="5" fill="none"/>
          <rect x="-24" y="34" width="48" height="10" rx="5" fill="#EC4899"/>`,
  },
  {
    dept: 'hostel', file: 'storage-cabinet.svg', id: 'hst7', badge: 'HST-007', label: 'Storage Cabinet',
    bg1: '#831843', bg2: '#0B1324', accent: '#EC4899',
    art: `<rect x="-34" y="-44" width="68" height="88" rx="6" fill="#1E293B" stroke="#F472B6" stroke-width="2.5"/>
          <line x1="0" y1="-44" x2="0" y2="44" stroke="#F472B6" stroke-width="2"/>
          <circle cx="-6" cy="0" r="3" fill="#FBCFE8"/><circle cx="6" cy="0" r="3" fill="#FBCFE8"/>`,
  },
  {
    dept: 'hostel', file: 'wall-clock.svg', id: 'hst8', badge: 'HST-008', label: 'Wall Clock',
    bg1: '#831843', bg2: '#0B1324', accent: '#F472B6',
    art: `<circle cx="0" cy="0" r="42" fill="#0F172A" stroke="#F472B6" stroke-width="4"/>
          <line x1="0" y1="0" x2="0" y2="-24" stroke="#F8FAFC" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="18" y2="10" stroke="#EC4899" stroke-width="3" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="4" fill="#F8FAFC"/>`,
  },
  {
    dept: 'hostel', file: 'bucket.svg', id: 'hst9', badge: 'HST-009', label: 'Utility Bucket',
    bg1: '#831843', bg2: '#0B1324', accent: '#38BDF8',
    art: `<polygon points="-32,-20 32,-20 24,36 -24,36" fill="#38BDF8" fill-opacity="0.45" stroke="#BAE6FD" stroke-width="2.5"/>
          <path d="M-30 -20 C-30 -44, 30 -44, 30 -20" stroke="#E2E8F0" stroke-width="3" fill="none"/>`,
  },
  {
    dept: 'hostel', file: 'common-room-equipment.svg', id: 'hst10', badge: 'HST-010', label: 'Common Room Kit',
    bg1: '#831843', bg2: '#0B1324', accent: '#EC4899',
    art: `<rect x="-38" y="-38" width="76" height="76" rx="8" fill="#FDE68A" fill-opacity="0.2" stroke="#F472B6" stroke-width="3"/>
          <circle cx="-24" cy="-24" r="5" fill="#F8FAFC"/><circle cx="24" cy="-24" r="5" fill="#F8FAFC"/>
          <circle cx="-24" cy="24" r="5" fill="#F8FAFC"/><circle cx="24" cy="24" r="5" fill="#F8FAFC"/>
          <circle cx="0" cy="0" r="10" fill="#EF4444" stroke="#F8FAFC" stroke-width="2"/>`,
  },

  // CANTEEN (10)
  {
    dept: 'canteen', file: 'serving-tray.svg', id: 'cnt1', badge: 'CNT-001', label: 'Serving Tray',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#F97316',
    art: `<rect x="-54" y="-28" width="108" height="56" rx="10" fill="#FB923C" fill-opacity="0.28" stroke="#FDBA74" stroke-width="2.5"/>
          <rect x="-42" y="-18" width="84" height="36" rx="5" fill="none" stroke="#FED7AA" stroke-width="1.5"/>`,
  },
  {
    dept: 'canteen', file: 'dinner-plate.svg', id: 'cnt2', badge: 'CNT-002', label: 'Dinner Plate',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#FB923C',
    art: `<circle cx="0" cy="0" r="44" fill="#CBD5E1" fill-opacity="0.25" stroke="#F8FAFC" stroke-width="3"/>
          <circle cx="0" cy="0" r="30" fill="none" stroke="#FDBA74" stroke-width="2"/>`,
  },
  {
    dept: 'canteen', file: 'drinking-cup.svg', id: 'cnt3', badge: 'CNT-003', label: 'Drinking Cup',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#38BDF8',
    art: `<polygon points="-24,-32 24,-32 18,36 -18,36" fill="#38BDF8" fill-opacity="0.35" stroke="#E2E8F0" stroke-width="2.5"/>
          <ellipse cx="0" cy="-32" rx="24" ry="6" fill="#0F172A" stroke="#E2E8F0" stroke-width="2"/>`,
  },
  {
    dept: 'canteen', file: 'water-dispenser.svg', id: 'cnt4', badge: 'CNT-004', label: 'Water Dispenser',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-26" y="-14" width="52" height="60" rx="6" fill="#E2E8F0" fill-opacity="0.2" stroke="#F8FAFC" stroke-width="2.5"/>
          <rect x="-18" y="-48" width="36" height="34" rx="8" fill="#38BDF8" fill-opacity="0.45" stroke="#BAE6FD" stroke-width="2"/>
          <circle cx="-10" cy="8" r="4" fill="#EF4444"/><circle cx="10" cy="8" r="4" fill="#38BDF8"/>`,
  },
  {
    dept: 'canteen', file: 'food-container.svg', id: 'cnt5', badge: 'CNT-005', label: 'Food Container',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#F97316',
    art: `<rect x="-46" y="-14" width="92" height="36" rx="6" fill="#94A3B8" fill-opacity="0.35" stroke="#F8FAFC" stroke-width="2"/>
          <rect x="-50" y="-24" width="100" height="12" rx="4" fill="#F97316" stroke="#FED7AA" stroke-width="1.5"/>`,
  },
  {
    dept: 'canteen', file: 'cooking-utensils.svg', id: 'cnt6', badge: 'CNT-006', label: 'Cooking Utensils',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#FB923C',
    art: `<ellipse cx="0" cy="14" rx="38" ry="18" fill="#64748B" stroke="#E2E8F0" stroke-width="2.5"/>
          <line x1="34" y1="8" x2="62" y2="-10" stroke="#F97316" stroke-width="6" stroke-linecap="round"/>
          <path d="M-12 -10 Q-16 -24 -8 -34 M8 -10 Q4 -24 12 -34" stroke="#FDBA74" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  {
    dept: 'canteen', file: 'refrigerator.svg', id: 'cnt7', badge: 'CNT-007', label: 'Refrigerator',
    bg1: '#0C4A6E', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-32" y="-46" width="64" height="92" rx="8" fill="#1E293B" stroke="#7DD3FC" stroke-width="2.5"/>
          <line x1="-32" y1="-10" x2="32" y2="-10" stroke="#7DD3FC" stroke-width="2"/>
          <line x1="20" y1="-34" x2="20" y2="-18" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
          <line x1="20" y1="0" x2="20" y2="26" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    dept: 'canteen', file: 'kitchen-equipment.svg', id: 'cnt8', badge: 'CNT-008', label: 'Kitchen Equipment',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#F97316',
    art: `<rect x="-30" y="10" width="60" height="32" rx="6" fill="#F97316" stroke="#FED7AA" stroke-width="2"/>
          <polygon points="-20,-32 20,-32 14,10 -14,10" fill="#CBD5E1" fill-opacity="0.35" stroke="#F8FAFC" stroke-width="2"/>
          <circle cx="0" cy="26" r="6" fill="#0F172A"/>`,
  },
  {
    dept: 'canteen', file: 'storage-container.svg', id: 'cnt9', badge: 'CNT-009', label: 'Storage Container',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#FB923C',
    art: `<rect x="-34" y="-24" width="68" height="62" rx="8" fill="#FB923C" fill-opacity="0.25" stroke="#FED7AA" stroke-width="2.5"/>
          <rect x="-38" y="-34" width="76" height="12" rx="4" fill="#F97316"/>`,
  },
  {
    dept: 'canteen', file: 'serving-equipment.svg', id: 'cnt10', badge: 'CNT-010', label: 'Serving Equipment',
    bg1: '#7C2D12', bg2: '#0B1324', accent: '#F97316',
    art: `<path d="M-38 4 C-38 -28, 38 -28, 38 4 Z" fill="#CBD5E1" fill-opacity="0.4" stroke="#F8FAFC" stroke-width="2.5"/>
          <rect x="-44" y="4" width="88" height="12" rx="4" fill="#F97316"/>
          <circle cx="0" cy="-24" r="5" fill="#FDBA74"/>`,
  },

  // STATIONERY (10)
  {
    dept: 'stationery', file: 'notebook.svg', id: 'stn1', badge: 'STN-001', label: 'Notebook',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#14B8A6',
    art: `<rect x="-34" y="-42" width="68" height="84" rx="6" fill="#0F766E" stroke="#5EEAD4" stroke-width="2.5"/>
          <line x1="-18" y1="-20" x2="20" y2="-20" stroke="#99F6E4" stroke-width="2.5"/>
          <line x1="-18" y1="-6" x2="20" y2="-6" stroke="#99F6E4" stroke-width="2.5"/>
          <line x1="-18" y1="8" x2="10" y2="8" stroke="#99F6E4" stroke-width="2.5"/>`,
  },
  {
    dept: 'stationery', file: 'blue-pen.svg', id: 'stn2', badge: 'STN-002', label: 'Blue Pen',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#3B82F6',
    art: `<g transform="rotate(35)">
            <rect x="-7" y="-42" width="14" height="68" rx="4" fill="#2563EB" stroke="#93C5FD" stroke-width="2"/>
            <polygon points="-7,26 7,26 0,46" fill="#E2E8F0"/>
            <circle cx="0" cy="46" r="2.5" fill="#3B82F6"/>
          </g>`,
  },
  {
    dept: 'stationery', file: 'black-pen.svg', id: 'stn3', badge: 'STN-003', label: 'Black Pen',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#94A3B8',
    art: `<g transform="rotate(35)">
            <rect x="-7" y="-42" width="14" height="68" rx="4" fill="#1E293B" stroke="#CBD5E1" stroke-width="2"/>
            <polygon points="-7,26 7,26 0,46" fill="#F8FAFC"/>
            <circle cx="0" cy="46" r="2.5" fill="#0F172A"/>
          </g>`,
  },
  {
    dept: 'stationery', file: 'pencil.svg', id: 'stn4', badge: 'STN-004', label: 'Drafting Pencil',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#FACC15',
    art: `<g transform="rotate(35)">
            <rect x="-7" y="-42" width="14" height="12" rx="2" fill="#F472B6"/>
            <rect x="-7" y="-30" width="14" height="56" fill="#FACC15" stroke="#FEF08A" stroke-width="1.5"/>
            <polygon points="-7,26 7,26 0,46" fill="#FDE68A"/>
            <polygon points="-2,40 2,40 0,46" fill="#1E293B"/>
          </g>`,
  },
  {
    dept: 'stationery', file: 'marker.svg', id: 'stn5', badge: 'STN-005', label: 'Whiteboard Marker',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#2DD4BF',
    art: `<g transform="rotate(35)">
            <rect x="-11" y="-36" width="22" height="58" rx="4" fill="#F8FAFC" stroke="#5EEAD4" stroke-width="2"/>
            <rect x="-11" y="-36" width="22" height="18" rx="3" fill="#14B8A6"/>
            <polygon points="-6,22 6,22 3,36 -3,36" fill="#0F172A"/>
          </g>`,
  },
  {
    dept: 'stationery', file: 'register.svg', id: 'stn6', badge: 'STN-006', label: 'Lab Register',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#14B8A6',
    art: `<rect x="-36" y="-44" width="72" height="88" rx="4" fill="#115E59" stroke="#5EEAD4" stroke-width="2.5"/>
          <rect x="-36" y="-44" width="14" height="88" fill="#0F172A"/>
          <rect x="-10" y="-22" width="34" height="18" rx="2" fill="#F8FAFC" fill-opacity="0.85"/>`,
  },
  {
    dept: 'stationery', file: 'file.svg', id: 'stn7', badge: 'STN-007', label: 'Project File',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#2DD4BF',
    art: `<rect x="-34" y="-42" width="68" height="84" rx="5" fill="#14B8A6" fill-opacity="0.3" stroke="#5EEAD4" stroke-width="2.5"/>
          <rect x="-24" y="-26" width="12" height="52" rx="3" fill="#CBD5E1"/>`,
  },
  {
    dept: 'stationery', file: 'folder.svg', id: 'stn8', badge: 'STN-008', label: 'Document Folder',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#14B8A6',
    art: `<path d="M-48 -28 H-10 L-2 -18 H48 V34 H-48 Z" fill="#0D9488" fill-opacity="0.45" stroke="#5EEAD4" stroke-width="2.5"/>`,
  },
  {
    dept: 'stationery', file: 'stapler.svg', id: 'stn9', badge: 'STN-009', label: 'Desktop Stapler',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#14B8A6',
    art: `<rect x="-46" y="16" width="92" height="12" rx="4" fill="#94A3B8"/>
          <path d="M-44 16 L36 -22 L44 -8 L-34 20 Z" fill="#14B8A6" stroke="#99F6E4" stroke-width="2"/>`,
  },
  {
    dept: 'stationery', file: 'calculator.svg', id: 'stn10', badge: 'STN-010', label: 'Scientific Calculator',
    bg1: '#134E4A', bg2: '#0B1324', accent: '#38BDF8',
    art: `<rect x="-32" y="-46" width="64" height="92" rx="8" fill="#1E293B" stroke="#5EEAD4" stroke-width="2.5"/>
          <rect x="-22" y="-36" width="44" height="20" rx="3" fill="#0F766E"/>
          <text x="16" y="-22" text-anchor="end" font-family="monospace" font-size="11" fill="#ECFDF5">sin(π/2)</text>
          <circle cx="-14" cy="0" r="5" fill="#475569"/><circle cx="0" cy="0" r="5" fill="#475569"/><circle cx="14" cy="0" r="5" fill="#475569"/>
          <circle cx="-14" cy="16" r="5" fill="#475569"/><circle cx="0" cy="16" r="5" fill="#475569"/><circle cx="14" cy="16" r="5" fill="#14B8A6"/>
          <circle cx="-14" cy="32" r="5" fill="#475569"/><circle cx="0" cy="32" r="5" fill="#475569"/><circle cx="14" cy="32" r="5" fill="#38BDF8"/>`,
  },
];

for (const p of products) {
  const svg = p.isBook ? bookCoverSvg(p) : wrapProductSvg(p);
  writeAsset(`products/${p.dept}/${p.file}`, svg);
}

console.log(`Generated ${departmentCovers.length} department covers and ${products.length} unique product SVG assets.`);
