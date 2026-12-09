import { defineCollection, defineConfig } from "@content-collections/core";
import nextEnv from "@next/env";
import { decode } from "html-entities";
import { z } from "zod";

import { contentToFeedHtml } from "@/lib/content/feed-html";
import { PAGES_DIR, POSTS_DIR } from "@/lib/content/paths";
import { pageRoutePath } from "@/lib/content/remark-page-metadata";
import { titleToHtml } from "@/lib/content/title";

nextEnv.loadEnvConfig(process.cwd());

const parseableDate = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Invalid date string",
});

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
    return {
      ...post,
      feedHtml: await contentToFeedHtml(post.content),
      title,
      htmlTitle,
      slug,
      date: new Date(post.date).toISOString(),
      permalink: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/${POSTS_DIR}/${slug}`,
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
  transform: (page) => ({
    ...page,
    path: pageRoutePath(page["_meta"].directory),
  }),
});

export default defineConfig({
  content: [posts, pages],
});
