import type { Route } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import avatarImg from "@/app/avatar.jpg";
import { IntentLink } from "@/components/intent-link";
import authorConfig from "@/lib/config/author";
import { POSTS_DIR } from "@/lib/content/paths";
import { getPosts } from "@/lib/posts";
import { cn } from "@/lib/utils";

import clickerIcon from "./icons/clicker.png";
import domainstackIcon from "./icons/domainstack.png";
import snoozleIcon from "./icons/snoozle.png";
import sofaIcon from "./icons/sofa.png";
import stanzaIcon from "./icons/stanza.png";
import uiIcon from "./icons/ui.png";
import versioneerIcon from "./icons/versioneer.png";

type Project = {
  name: string;
  url: string;
  tagline: string;
  icon: StaticImageData;
};

const projects: readonly Project[] = [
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
] as const;

const contactLinks = [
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
] as const;

const RECENT_POSTS = 5;

const sectionHeadingClassName = "section-heading";
const headingLinkClassName =
  "underline decoration-transparent decoration-1 underline-offset-2 transition-[text-decoration-color] duration-120 ease-out hover:decoration-foreground";
const itemNameClassName =
  "underline decoration-transparent decoration-1 underline-offset-2 transition-[text-decoration-color] duration-120 ease-out group-hover:decoration-foreground max-sm:mr-0.5 sm:block";
const itemDescriptionClassName = "text-muted-foreground sm:block sm:text-sm";
const outboundArrowClassName =
  "inline-block motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5";

const MoreLink = ({ href, children }: { href: Route; children: React.ReactNode }) => (
  <Link
    href={href}
    className="group mt-stack inline-flex items-center gap-1.5 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:text-foreground"
  >
    {children}
    <span
      aria-hidden="true"
      className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-0.5"
    >
      →
    </span>
  </Link>
);

const Page = () => {
  const posts = getPosts();

  return (
    <div className="flex flex-col gap-section">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Image
            src={avatarImg}
            alt=""
            width={64}
            height={64}
            quality={75}
            preload
            className="size-8 shrink-0 rounded-full outline-1 -outline-offset-1 outline-foreground/10"
          />
          <h1 className="text-lg font-medium">{authorConfig.name}</h1>
        </div>
        <p className="text-pretty">
          I&rsquo;m a developer based in the Boston area working on some cool stuff.
        </p>
        <nav aria-label="Contact" className="flex flex-wrap gap-x-[18px] gap-y-1">
          {contactLinks.map(({ label, href, external }) => (
            <a
              key={label}
              href={href}
              target={external ? "_blank" : undefined}
              rel={`me${external ? " noopener noreferrer" : ""}`}
              className="link-subtle"
            >
              {label}
              {external && <span aria-hidden="true">&nbsp;↗</span>}
            </a>
          ))}
        </nav>
      </header>

      <section aria-labelledby="projects">
        <h2 id="projects" className={sectionHeadingClassName}>
          <Link href="/projects" className={headingLinkClassName}>
            Projects
          </Link>
        </h2>
        <ul className="flex flex-col gap-list">
          {projects.map((project) => (
            <li key={project.name}>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex gap-2.5"
              >
                {/* 16px squircle centered on the first 22.4px line, so wrapped taglines hang beside it */}
                <Image
                  src={project.icon}
                  alt=""
                  width={32}
                  height={32}
                  className="mt-[3px] size-4 shrink-0 rounded-[26%] outline-1 -outline-offset-1 outline-foreground/10"
                />
                <span>
                  <span className={itemNameClassName}>{project.name}</span>{" "}
                  <span className={itemDescriptionClassName}>
                    {project.tagline}
                    <span aria-hidden="true">
                      &nbsp;<span className={outboundArrowClassName}>↗</span>
                    </span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <MoreLink href="/projects">All projects</MoreLink>
      </section>

      <section aria-labelledby="writing">
        <h2 id="writing" className={sectionHeadingClassName}>
          <Link href={`/${POSTS_DIR}`} className={headingLinkClassName}>
            Writing
          </Link>
        </h2>
        <ul className="flex flex-col gap-list">
          {posts.slice(0, RECENT_POSTS).map(({ slug, title, htmlTitle, date }) => (
            <li key={slug}>
              <IntentLink
                href={`/${POSTS_DIR}/${slug}`}
                className="group flex items-baseline justify-between gap-4"
              >
                <span
                  className={cn(
                    "underline decoration-transparent decoration-1 underline-offset-2",
                    "transition-[text-decoration-color] duration-120 ease-out group-hover:decoration-foreground",
                  )}
                  dangerouslySetInnerHTML={{ __html: htmlTitle || title }}
                />
                <time
                  dateTime={new Date(date).toISOString()}
                  className="shrink-0 text-muted-foreground tabular-nums"
                >
                  {new Date(date).getUTCFullYear()}
                </time>
              </IntentLink>
            </li>
          ))}
        </ul>
        <MoreLink href={`/${POSTS_DIR}`}>All notes</MoreLink>
      </section>
    </div>
  );
};

export default Page;
