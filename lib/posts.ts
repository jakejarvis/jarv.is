import { allPosts } from "content-collections";
import type { Post } from "content-collections";

import { POSTS_DIR } from "@/lib/content/paths";

/** Use generated content collections data to get all post slugs. */
export const getSlugs = (): string[] => {
  return allPosts.map((post) => post.slug);
};

/** Returns the post for a given slug, or undefined if the slug does not exist. */
export const getPost = (slug: string): Post | undefined => {
  return allPosts.find((post) => post.slug === slug);
};

/**
 * Returns the post for a page slug in the "notes/<slug>" format used by the `page` and `comment` tables
 * (e.g. "notes/dark-mode"), or undefined if it isn't an existing post.
 */
export const getPostByPageSlug = (pageSlug: string): Post | undefined => {
  const prefix = `${POSTS_DIR}/`;
  if (!pageSlug.startsWith(prefix)) return undefined;
  return getPost(pageSlug.slice(prefix.length));
};

/** Returns ALL posts, sorted reverse chronologically. */
export const getPosts = (): Post[] =>
  allPosts.toSorted(
    (post1, post2) => new Date(post2.date).getTime() - new Date(post1.date).getTime(),
  );
