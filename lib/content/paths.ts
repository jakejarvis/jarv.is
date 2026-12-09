/** Path to directory with .mdx files, relative to project root. */
const POSTS_DIR = "notes" as const;

/** Path to the app directory, whose page.mdx files are standalone MDX pages, relative to project root. */
const PAGES_DIR = "app" as const;

export { PAGES_DIR, POSTS_DIR };
