import { glob } from "node:fs/promises";
import path from "node:path";

import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";

import { getPosts } from "@/lib/posts";

const getStaticRoutes = async (): Promise<string[]> => {
  "use cache";
  cacheLife("max");

  const pages = await Array.fromAsync(
    glob("**/page.{tsx,mdx}", { cwd: path.join(process.cwd(), "app") }),
  );

  // Don't include dynamic routes or route groups
  return pages.filter((page) => !/(^|\/)(\[[^/]*\]|\([^/]*\))\/page\.(tsx|mdx)$/.test(page));
};

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const routes: MetadataRoute.Sitemap = [
    {
      url: process.env.NEXT_PUBLIC_BASE_URL ?? "/",
      priority: 1.0,
      lastModified: new Date(process.env.BUILD_TIME ?? 0),
    },
    { url: `${process.env.NEXT_PUBLIC_BASE_URL}/tweets` },
    { url: `${process.env.NEXT_PUBLIC_BASE_URL}/y2k` },
  ];

  const staticRoutes = await getStaticRoutes();
  const posts = getPosts();

  // Turn each page file into an absolute URL, leaving out route group segments
  staticRoutes.forEach((route) => {
    const routePath = route
      .replace(/(^|\/)page\.(tsx|mdx)$/, "")
      .split("/")
      .filter((segment) => !/^\(.+\)$/.test(segment))
      .join("/");

    routes.push({
      url: `${process.env.NEXT_PUBLIC_BASE_URL}/${routePath}`,
    });
  });

  posts.forEach((post) => {
    routes.push({
      url: post.permalink,
      lastModified: new Date(post.date),
    });
  });

  // glob doesn't return pages in a stable order
  routes.sort((a, b) => (a.url < b.url ? -1 : 1));

  return routes;
};

export default sitemap;
