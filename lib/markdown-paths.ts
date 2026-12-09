import { allPages, allPosts } from "content-collections";

import { POSTS_DIR } from "@/lib/content/paths";

// Which pages have markdown versions and where they're served, with nothing server-only, so proxy.ts and page
// metadata can check a path without loading the markdown builders

/** Route paths of the TSX pages whose markdown versions lib/data/markdown-pages.ts builds by hand. */
const TSX_MARKDOWN_PATHS = ["/", `/${POSTS_DIR}`, "/projects"] as const;

type TsxMarkdownPath = (typeof TSX_MARKDOWN_PATHS)[number];

const markdownPaths = new Set<string>([
  ...TSX_MARKDOWN_PATHS,
  ...allPosts.map((post) => post.path),
  ...allPages.map((page) => page.path),
]);

/** Whether the page at a route path has a markdown version. */
const hasMarkdown = (path: string): boolean => markdownPaths.has(path);

/** Where a page's markdown version is linked: "/notes/dark-mode" → "/notes/dark-mode.md", and "/" → "/index.md". */
const toMarkdownPath = (path: string): string => (path === "/" ? "/index.md" : `${path}.md`);

/** The route handler path that serves it: "/notes/dark-mode" → "/md/notes/dark-mode", and "/" → "/md". */
const toMarkdownRoute = (path: string): string => (path === "/" ? "/md" : `/md${path}`);

export type { TsxMarkdownPath };
export { TSX_MARKDOWN_PATHS, hasMarkdown, toMarkdownPath, toMarkdownRoute };
