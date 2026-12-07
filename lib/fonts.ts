// A weird system but makes it impossible to accidentally end up with multiple imports of the same font. See:
// https://nextjs.org/docs/pages/building-your-application/optimizing/fonts#reusing-fonts

import localFont from "next/font/local";

export const Inter = localFont({
  src: "../fonts/inter/InterVariable.latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  preload: true,
  adjustFontFallback: "Arial",
});

// A separate family so it isn't preloaded on every page; globals.css applies it to italic elements only
export const InterItalic = localFont({
  src: "../fonts/inter/InterVariable-Italic.latin.woff2",
  weight: "100 900",
  style: "italic",
  display: "swap",
  variable: "--font-inter-italic",
  preload: false,
  adjustFontFallback: false,
});

export const MonaspaceNeon = localFont({
  src: "../fonts/monaspace/MonaspaceNeonVariable.latin.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  variable: "--font-monaspace-neon",
  preload: true,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});

export const ComicNeue = localFont({
  src: [
    { path: "../fonts/comic-neue/ComicNeue-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/comic-neue/ComicNeue-Bold.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["'Comic Sans MS'", "'Comic Sans'", "cursive"],
});
