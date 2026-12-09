import "server-only";
import { allPages, allPosts } from "content-collections";

import { getTsxPageDocuments } from "@/lib/data/markdown-pages";

type MarkdownDocument = {
  /** Route path of the HTML page, e.g. "/notes/dark-mode" */
  path: string;
  /** Absolute URL of the HTML page */
  permalink: string;
  /** Builds the markdown version of the page */
  render: () => Promise<string>;
};

const fromCollection = ({
  path,
  permalink,
  markdown,
}: {
  path: string;
  permalink: string;
  markdown: string;
}): MarkdownDocument => ({ path, permalink, render: async () => markdown });

/** Every page that has a markdown version: the MDX notes and pages, then the TSX pages. */
const getMarkdownDocuments = (): MarkdownDocument[] => [
  ...allPosts.map(fromCollection),
  ...allPages.map(fromCollection),
  ...getTsxPageDocuments(),
];

/** Returns the page at a route path that has a markdown version, or undefined if there isn't one. */
const getMarkdownDocument = (path: string): MarkdownDocument | undefined =>
  getMarkdownDocuments().find((document) => document.path === path);

export type { MarkdownDocument };
export { getMarkdownDocument, getMarkdownDocuments };
