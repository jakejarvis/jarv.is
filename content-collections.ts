import { defineCollection, defineConfig } from "@content-collections/core";
import nextEnv from "@next/env";
import { decode } from "html-entities";
import { z } from "zod";

import { contentToFeedHtml } from "@/lib/content/feed-html";
import { contentToMarkdown } from "@/lib/content/markdown";
import type { NormalizeOptions } from "@/lib/content/normalize";
import { PAGES_DIR, POSTS_DIR } from "@/lib/content/paths";
import { pageRoutePath } from "@/lib/content/remark-page-metadata";
import { titleToHtml } from "@/lib/content/title";

nextEnv.loadEnvConfig(process.cwd());

const parseableDate = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Invalid date string",
});

/**
 * Where a document's links and images point once it leaves the site's own pages (feeds and markdown): its own URL,
 * and its source folder on GitHub for relative paths like images, which Next otherwise bundles under hashed names.
 */
const documentUrls = (url: string, sourceFile: string): NormalizeOptions => {
  const sourceDir = sourceFile.slice(0, sourceFile.lastIndexOf("/") + 1);
  const repo = process.env.NEXT_PUBLIC_GITHUB_REPO;
  return {
    url,
    assetsUrl: repo ? `https://raw.githubusercontent.com/${repo}/HEAD/${sourceDir}` : undefined,
    source: sourceFile,
  };
};

const posts = defineCollection({
  name: "posts",
  directory: POSTS_DIR,
  include: "*/index.mdx",
  schema: z.object({
    content: z.string(),
    date: parseableDate,
    title: z.string(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
    noComments: z.boolean().optional(),
  }),
  transform: async (post) => {
    const slug = post["_meta"].directory;
    const htmlTitle = await titleToHtml(post.title);
    const title = decode(htmlTitle.replace(/<[^>]*>/g, ""));
    const date = new Date(post.date).toISOString();
    const path = `/${POSTS_DIR}/${slug}`;
    const permalink = `${process.env.NEXT_PUBLIC_BASE_URL || ""}${path}`;
    const urls = documentUrls(permalink, `${POSTS_DIR}/${post["_meta"].filePath}`);
    return {
      ...post,
      feedHtml: await contentToFeedHtml(post.content, urls),
      markdown: await contentToMarkdown(post.content, {
        ...urls,
        heading: post.title,
        frontmatter: {
          title,
          description: post.description,
          date,
          tags: post.tags,
          url: permalink,
        },
      }),
      title,
      htmlTitle,
      slug,
      date,
      path,
      permalink,
    };
  },
});

const pages = defineCollection({
  name: "pages",
  directory: PAGES_DIR,
  include: "**/page.mdx",
  schema: z.object({
    content: z.string(),
    title: z.string(),
    description: z.string(),
  }),
  transform: async (page) => {
    const path = pageRoutePath(page["_meta"].directory);
    const permalink = `${process.env.NEXT_PUBLIC_BASE_URL || ""}${path}`;
    return {
      ...page,
      markdown: await contentToMarkdown(page.content, {
        ...documentUrls(permalink, `${PAGES_DIR}/${page["_meta"].filePath}`),
        frontmatter: {
          title: page.title,
          description: page.description,
          url: permalink,
        },
      }),
      path,
      permalink,
    };
  },
});

export default defineConfig({
  content: [posts, pages],
});
