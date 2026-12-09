// Loaded by @next/mdx through an absolute path, so Node imports this file directly (stripping its types): it can only
// import packages, not local modules or `@/` paths
import path from "node:path";

type Options = {
  /** Absolute path to the app directory */
  appDir: string;
};

type Tree = {
  children: unknown[];
};

type File = {
  path?: string;
};

/** Turns a page's directory under app/ into its route path, leaving out route groups (e.g. "uses" → "/uses"). */
const pageRoutePath = (directory: string): string =>
  `/${directory
    .split(/[\\/]/)
    .filter((segment) => segment && segment !== "." && !/^\(.+\)$/.test(segment))
    .join("/")}`;

const isMetadataExport = (node: unknown): boolean =>
  typeof node === "object" &&
  node !== null &&
  "type" in node &&
  node.type === "mdxjsEsm" &&
  "value" in node &&
  typeof node.value === "string" &&
  /\bexport\s+(const|let|var|function|async\s+function)\s+(metadata|generateMetadata)\b/.test(
    node.value,
  );

/**
 * Gives every app/**\/page.mdx a `metadata` export built from its frontmatter, by way of the content-collections
 * `pages` entry for its route, so that the frontmatter is the one place a page's title and description live.
 */
const remarkPageMetadata =
  ({ appDir }: Options) =>
  (tree: Tree, file: File): void => {
    if (!file.path) return;

    const relativePath = path.relative(appDir, file.path);
    if (relativePath.startsWith("..") || path.basename(relativePath) !== "page.mdx") return;

    if (tree.children.some(isMetadataExport)) {
      throw new Error(
        `[remark-page-metadata] ${file.path} exports its own metadata; put its title and description in frontmatter instead`,
      );
    }

    const routePath = pageRoutePath(path.dirname(relativePath));
    const importSource = "@/lib/pages";
    const value = `import { getPageMetadata } from "${importSource}";\nexport const metadata = getPageMetadata(${JSON.stringify(routePath)});`;

    tree.children.unshift({
      type: "mdxjsEsm",
      value,
      data: {
        estree: {
          type: "Program",
          sourceType: "module",
          body: [
            {
              type: "ImportDeclaration",
              specifiers: [
                {
                  type: "ImportSpecifier",
                  imported: { type: "Identifier", name: "getPageMetadata" },
                  local: { type: "Identifier", name: "getPageMetadata" },
                },
              ],
              source: {
                type: "Literal",
                value: importSource,
                raw: JSON.stringify(importSource),
              },
              attributes: [],
            },
            {
              type: "ExportNamedDeclaration",
              declaration: {
                type: "VariableDeclaration",
                kind: "const",
                declarations: [
                  {
                    type: "VariableDeclarator",
                    id: { type: "Identifier", name: "metadata" },
                    init: {
                      type: "CallExpression",
                      callee: { type: "Identifier", name: "getPageMetadata" },
                      arguments: [
                        {
                          type: "Literal",
                          value: routePath,
                          raw: JSON.stringify(routePath),
                        },
                      ],
                      optional: false,
                    },
                  },
                ],
              },
              specifiers: [],
              source: null,
              attributes: [],
            },
          ],
        },
      },
    });
  };

export default remarkPageMetadata;
export { pageRoutePath };
