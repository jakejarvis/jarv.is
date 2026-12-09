import "server-only";
import { allPages } from "content-collections";

import { getTsxPageDocuments } from "@/lib/data/markdown-pages";
import { getPosts } from "@/lib/posts";

type MarkdownDocument = {
  /** Route path of the HTML page, e.g. "/notes/dark-mode" */
  path: string;
  /** Absolute URL of the HTML page */
  permalink: string;
  title: string;
  description?: string;
  /** Builds the markdown version of the page */
  render: () => Promise<string>;
};

const fromCollection = ({
  path,
  permalink,
  title,
  description,
  markdown,
}: Omit<MarkdownDocument, "render"> & { markdown: string }): MarkdownDocument => ({
  path,
  permalink,
  title,
  description,
  render: async () => markdown,
});

/** Every page that has a markdown version: the TSX pages, the MDX pages, then the notes, newest first. */
const getMarkdownDocuments = (): MarkdownDocument[] => [
  ...getTsxPageDocuments(),
  ...allPages.map(fromCollection),
  ...getPosts().map(fromCollection),
];

/** Returns the page at a route path that has a markdown version, or undefined if there isn't one. */
const getMarkdownDocument = (path: string): MarkdownDocument | undefined =>
  getMarkdownDocuments().find((document) => document.path === path);

export type { MarkdownDocument };
export { getMarkdownDocument, getMarkdownDocuments };
