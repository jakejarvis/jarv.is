import "server-only";
import { allPages, allPosts } from "content-collections";

type MarkdownDocument = {
  /** Route path of the HTML page, e.g. "/notes/dark-mode" */
  path: string;
  /** Absolute URL of the HTML page */
  permalink: string;
  markdown: string;
};

/** Every page that has a markdown version. */
const getMarkdownDocuments = (): MarkdownDocument[] => [...allPosts, ...allPages];

/** Returns the markdown version of the page at a route path, or undefined if it has none. */
const getMarkdownDocument = (path: string): MarkdownDocument | undefined =>
  getMarkdownDocuments().find((document) => document.path === path);

export type { MarkdownDocument };
export { getMarkdownDocument, getMarkdownDocuments };
