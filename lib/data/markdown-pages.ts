import "server-only";
import type { Root, RootContent } from "mdast";

import { getGitHubData } from "@/app/projects/github";
import authorConfig from "@/lib/config/author";
import pagesConfig from "@/lib/config/pages";
import siteConfig from "@/lib/config/site";
import { toMarkdownDocument } from "@/lib/content/markdown";
import { heading, link, list, paragraph, text } from "@/lib/content/mdast";
import { POSTS_DIR } from "@/lib/content/paths";
import type { MarkdownDocument } from "@/lib/data/markdown";
import { formatCount } from "@/lib/format";
import { getPosts } from "@/lib/posts";

// Hand-written markdown versions of the TSX pages, built from the same config and data as the pages themselves

const absoluteUrl = (path: string): string => `${process.env.NEXT_PUBLIC_BASE_URL || ""}${path}`;

const root = (children: RootContent[]): Root => ({ type: "root", children });

const homePage: MarkdownDocument = {
  path: "/",
  permalink: absoluteUrl("/"),
  render: async () => {
    const { intro, contactLinks, projects, recentPostCount } = pagesConfig.home;

    return toMarkdownDocument(
      root([
        paragraph([text(intro)]),
        list(contactLinks.map(({ label, href }) => [link(href, label)])),
        heading(2, "Projects"),
        list(projects.map(({ name, url, tagline }) => [link(url, name), text(`: ${tagline}`)])),
        paragraph([link(absoluteUrl("/projects"), "All projects")]),
        heading(2, "Writing"),
        list(
          getPosts()
            .slice(0, recentPostCount)
            .map(({ permalink, title, date }) => [
              link(permalink, title),
              text(` (${new Date(date).getUTCFullYear()})`),
            ]),
        ),
        paragraph([link(absoluteUrl(`/${POSTS_DIR}`), "All notes")]),
      ]),
      {
        frontmatter: {
          title: `${siteConfig.name} – ${siteConfig.tagline}`,
          description: siteConfig.description,
          url: absoluteUrl("/"),
        },
        heading: authorConfig.name,
      },
    );
  },
};

const notesPage: MarkdownDocument = {
  path: `/${POSTS_DIR}`,
  permalink: absoluteUrl(`/${POSTS_DIR}`),
  render: async () => {
    const { title, description } = pagesConfig.notes;
    const postsByYear = Map.groupBy(getPosts(), (post) => new Date(post.date).getUTCFullYear());

    return toMarkdownDocument(
      root(
        [...postsByYear].flatMap(([year, posts]) => [
          heading(2, String(year)),
          list(
            posts.map((post) => [
              text(`${post.date.slice(0, 10)}: `),
              link(post.permalink, post.title),
              ...(post.description ? [text(` – ${post.description}`)] : []),
            ]),
          ),
        ]),
      ),
      {
        frontmatter: { title, description, url: absoluteUrl(`/${POSTS_DIR}`) },
        heading: title,
      },
    );
  },
};

const projectsPage: MarkdownDocument = {
  path: "/projects",
  permalink: absoluteUrl("/projects"),
  render: async () => {
    const { title, description, allReposUrl } = pagesConfig.projects;
    const { contributions, repos } = await getGitHubData();
    const contributionCount = contributions.reduce((total, day) => total + day.count, 0);

    return toMarkdownDocument(
      root([
        heading(2, "Activity"),
        paragraph([
          text(
            contributions.length > 0
              ? `${formatCount(contributionCount, "contribution")} on GitHub in the past year.`
              : "Unable to load contribution data right now.",
          ),
        ]),
        heading(2, "Repositories"),
        repos.length > 0
          ? list(
              repos.map((repo) => {
                const details = [
                  repo.primaryLanguage?.name,
                  repo.stargazerCount > 0 ? formatCount(repo.stargazerCount, "star") : undefined,
                ].filter((detail) => detail !== undefined);

                return [
                  link(repo.url, repo.name),
                  text(
                    `${repo.description ? `: ${repo.description}` : ""}${details.length > 0 ? ` (${details.join(", ")})` : ""}`,
                  ),
                ];
              }),
            )
          : paragraph([text("Unable to load repository data right now.")]),
        paragraph([link(allReposUrl, "All repositories")]),
      ]),
      {
        frontmatter: { title, description, url: absoluteUrl("/projects") },
        heading: title,
      },
    );
  },
};

/** The TSX pages that have markdown versions; /projects 404s without a GitHub token, so its markdown does too. */
const getTsxPageDocuments = (): MarkdownDocument[] => [
  homePage,
  notesPage,
  ...(process.env.GITHUB_TOKEN ? [projectsPage] : []),
];

export { getTsxPageDocuments };
