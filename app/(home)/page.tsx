import Link from "next/link";

import authorConfig from "@/lib/config/author";
import { getFrontMatter, POSTS_DIR } from "@/lib/posts";
import { cn } from "@/lib/utils";

type Project = {
  name: string;
  url: string;
  tagline: string;
};

const projects: readonly Project[] = [
  {
    name: "Domainstack",
    url: "https://domainstack.io",
    tagline: "Domain intelligence made easy",
  },
  {
    name: "Sofa",
    url: "https://sofa.watch",
    tagline: "Self-hosted movie & TV show tracker",
  },
  {
    name: "Clicker",
    url: "https://clicker.jarv.is",
    tagline: "The missing Apple TV remote for macOS",
  },
  {
    name: "Stanza",
    url: "https://stanza.tools",
    tagline: "shadcn/ui for infrastructure",
  },
  {
    name: "Versioneer",
    url: "https://versioneer.app",
    tagline: "macOS app updater with privacy-friendly crowdsourcing",
  },
  {
    name: "Snoozle",
    url: "https://snoozle.ai",
    tagline: "AI-powered bedtime stories for kids",
  },
  {
    name: "Jarvis UI",
    url: "https://ui.jarv.is",
    tagline: "An obsessively pixel-perfect component library",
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

const sectionHeadingClassName = "mb-1.5 text-body font-normal text-muted-foreground";
const descriptorClassName =
  "text-muted-foreground transition-colors duration-120 ease-out group-hover:text-foreground";

const Page = () => {
  const posts = getFrontMatter();

  return (
    <div className="flex flex-col gap-14">
      <header className="flex flex-col gap-3.5">
        <h1 className="text-2xl font-medium">{authorConfig.name}</h1>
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
          Projects
        </h2>
        <ul className="flex flex-col gap-1">
          {projects.map((project) => (
            <li key={project.name}>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-block"
              >
                {project.name} <span className={descriptorClassName}>{project.tagline}</span>
              </a>
            </li>
          ))}
        </ul>
        <Link href="/projects" className="mt-2.5 inline-block text-muted-foreground link-subtle">
          More on GitHub
        </Link>
      </section>

      <section aria-labelledby="writing">
        <h2 id="writing" className={sectionHeadingClassName}>
          Writing
        </h2>
        <ul className="flex flex-col gap-1">
          {posts.slice(0, RECENT_POSTS).map(({ slug, title, htmlTitle, date }) => (
            <li key={slug}>
              <Link
                href={`/${POSTS_DIR}/${slug}`}
                className="group flex items-baseline justify-between gap-4"
              >
                <span
                  className={cn(
                    "underline decoration-transparent decoration-1 underline-offset-4",
                    "transition-[text-decoration-color] duration-120 ease-out group-hover:decoration-foreground",
                  )}
                  dangerouslySetInnerHTML={{ __html: htmlTitle || title }}
                />
                <time
                  dateTime={new Date(date).toISOString()}
                  className={cn(descriptorClassName, "shrink-0 tabular-nums")}
                >
                  {new Date(date).getUTCFullYear()}
                </time>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/notes" className="mt-2.5 inline-block text-muted-foreground link-subtle">
          All {posts.length} notes
        </Link>
      </section>
    </div>
  );
};

export default Page;
