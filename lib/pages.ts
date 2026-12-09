import { allPages } from "content-collections";
import type { Metadata } from "next";

import { createMetadata } from "@/lib/metadata";

/**
 * Returns the metadata for the app/**\/page.mdx page at a route path (e.g. "/uses"), built from its frontmatter.
 * Injected into every MDX page by lib/content/remark-page-metadata.ts.
 */
const getPageMetadata = (routePath: string): Metadata => {
  const match = allPages.find((page) => page.path === routePath);

  if (!match) {
    throw new Error(`[lib/pages] no MDX page found at "${routePath}"`);
  }

  return createMetadata({
    title: match.title,
    description: match.description,
    canonical: match.path,
  });
};

export { getPageMetadata };
