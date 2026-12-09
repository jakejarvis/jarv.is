import type { Metadata } from "next";

import authorConfig from "@/lib/config/author";
import siteConfig from "@/lib/config/site";
import { hasMarkdown, toMarkdownPath } from "@/lib/markdown-paths";

const feedTypes = {
  "application/rss+xml": [
    {
      title: `${siteConfig.name} (RSS)`,
      url: "/feed.xml",
    },
  ],
  "application/atom+xml": [
    {
      title: `${siteConfig.name} (Atom)`,
      url: "/feed.atom",
    },
  ],
};

/** The alternate versions linked from the page at a route path: the site's feeds, and the page's markdown if any. */
const alternateTypes = (canonical: string): NonNullable<Metadata["alternates"]>["types"] => ({
  ...feedTypes,
  ...(hasMarkdown(canonical) ? { "text/markdown": toMarkdownPath(canonical) } : {}),
});

export const defaultMetadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL!),
  title: {
    template: `%s – ${siteConfig.name}`,
    default: `${siteConfig.name} – ${siteConfig.tagline}`,
  },
  description: siteConfig.description,
  openGraph: {
    siteName: siteConfig.name,
    title: {
      template: "%s",
      default: `${siteConfig.name} – ${siteConfig.tagline}`,
    },
    url: "/",
    locale: process.env.NEXT_PUBLIC_SITE_LOCALE?.replace("-", "_"),
    type: "website",
  },
  twitter: {
    creator: `@${authorConfig.social?.twitter}`,
  },
  alternates: {
    canonical: "/",
    types: alternateTypes("/"),
  },
  other: {
    humans: "/humans.txt",
  },
};

/**
 * Merges a page's metadata over the site's defaults.
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 */
export const createMetadata = (metadata: Metadata & { canonical: string }): Metadata => ({
  ...defaultMetadata,
  ...metadata,
  openGraph: {
    ...defaultMetadata.openGraph,
    title: metadata.title!,
    description: metadata.description!,
    url: metadata.canonical,
    ...metadata.openGraph,
  },
  twitter: {
    ...defaultMetadata.twitter,
    ...metadata.twitter,
  },
  alternates: {
    ...defaultMetadata.alternates,
    canonical: metadata.canonical,
    types: alternateTypes(metadata.canonical),
    ...metadata.alternates,
  },
  other: {
    ...defaultMetadata.other,
    ...metadata.other,
  },
});
