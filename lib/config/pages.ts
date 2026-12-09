import clickerIcon from "@/app/(home)/icons/clicker.png";
import domainstackIcon from "@/app/(home)/icons/domainstack.png";
import snoozleIcon from "@/app/(home)/icons/snoozle.png";
import sofaIcon from "@/app/(home)/icons/sofa.png";
import stanzaIcon from "@/app/(home)/icons/stanza.png";
import uiIcon from "@/app/(home)/icons/ui.png";
import versioneerIcon from "@/app/(home)/icons/versioneer.png";
import authorConfig from "@/lib/config/author";

/** Copy for the TSX pages, shared by each page and its markdown version (lib/data/markdown-pages.ts). */
const pagesConfig = {
  home: {
    intro: "I’m a developer based in the Boston area working on some cool stuff.",
    contactLinks: [
      { label: "Email", href: `mailto:${authorConfig.email}`, external: false },
      { label: "GitHub", href: `https://github.com/${authorConfig.social.github}`, external: true },
      {
        label: "Bluesky",
        href: `https://bsky.app/profile/${authorConfig.social.bluesky}`,
        external: true,
      },
      {
        label: "Mastodon",
        href: authorConfig.social.mastodon.replace(/^@([^@]+)@(.+)$/, "https://$2/@$1"),
        external: true,
      },
      {
        label: "LinkedIn",
        href: `https://www.linkedin.com/in/${authorConfig.social.linkedin}/`,
        external: true,
      },
    ],
    projects: [
      {
        name: "Domainstack",
        url: "https://domainstack.io",
        tagline: "Domain intelligence made easy",
        icon: domainstackIcon,
      },
      {
        name: "Sofa",
        url: "https://sofa.watch",
        tagline: "Self-hosted movie & TV show tracker",
        icon: sofaIcon,
      },
      {
        name: "Clicker",
        url: "https://clicker.jarv.is",
        tagline: "The missing Apple TV remote for macOS",
        icon: clickerIcon,
      },
      {
        name: "Stanza",
        url: "https://stanza.tools",
        tagline: "shadcn/ui for infrastructure",
        icon: stanzaIcon,
      },
      {
        name: "Versioneer",
        url: "https://versioneer.app",
        tagline: "macOS app updater with privacy-friendly crowdsourcing",
        icon: versioneerIcon,
      },
      {
        name: "Snoozle",
        url: "https://snoozle.ai",
        tagline: "AI-powered bedtime stories for kids",
        icon: snoozleIcon,
      },
      {
        name: "Jarvis UI",
        url: "https://ui.jarv.is",
        tagline: "An obsessively pixel-perfect component library",
        icon: uiIcon,
      },
    ],
    /** How many of the newest posts the home page lists */
    recentPostCount: 5,
  },
  notes: {
    title: "Notes",
    description: `Recent posts by ${authorConfig.name}.`,
  },
  projects: {
    title: "Projects",
    description: `Most-starred repositories by @${process.env.NEXT_PUBLIC_GITHUB_USERNAME} on GitHub`,
    allReposUrl: `https://github.com/${process.env.NEXT_PUBLIC_GITHUB_USERNAME}?tab=repositories&type=source&sort=stargazers`,
  },
} as const;

export default pagesConfig;
