// a weird system but makes it impossible to accidentally end up with multiple imports of the same font. see:
// https://nextjs.org/docs/pages/building-your-application/optimizing/fonts#reusing-fonts

import {
  Comic_Neue as ComicNeueLoader,
  JetBrains_Mono as JetBrainsMonoLoader,
} from "next/font/google";
import localFont from "next/font/local";

// Self-hosted because Google Fonts and Fontsource builds of Inter strip its character variants
// (cv05, cv08, cv11, ss03), which globals.css turns on site-wide. These are the official rsms/inter
// v4.1 variable fonts (wght + opsz axes), subset to Latin with every layout feature kept:
//   pyftsubset InterVariable.woff2 --layout-features='*' --flavor=woff2 \
//     --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+2215,U+FEFF,U+FFFD" \
//     --output-file=InterVariable.latin.woff2
// (and the same for InterVariable-Italic.woff2). License: fonts/inter/LICENSE.txt (SIL OFL 1.1).
export const Inter = localFont({
  src: "../fonts/inter/InterVariable.latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  preload: true,
  adjustFontFallback: "Arial",
});

// a separate family so it isn't preloaded on every page; globals.css applies it to italic elements only
export const InterItalic = localFont({
  src: "../fonts/inter/InterVariable-Italic.latin.woff2",
  weight: "100 900",
  style: "italic",
  display: "swap",
  variable: "--font-inter-italic",
  preload: false,
  adjustFontFallback: false,
});

export const JetBrainsMono = JetBrainsMonoLoader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  preload: true,
});

export const ComicNeue = ComicNeueLoader({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  fallback: ["'Comic Sans MS'", "'Comic Sans'", "cursive"],
  preload: false,
});
