import type { Paragraph, Parent, Root, RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { Plugin } from "unified";

import { jsxHandlers } from "@/lib/content/components";
import type { JsxContext } from "@/lib/content/components";
import { evaluateProgram, isEmptyParagraph, paragraph, text } from "@/lib/content/mdast";
import type { JsxElement, MdxExpression } from "@/lib/content/mdast";

type NormalizeOptions = {
  /** The document's own absolute URL, which root-relative links and #anchors are resolved against */
  url: string;
  /** Absolute URL (ending in a slash) of the folder holding the document's source, for relative paths like images */
  assetsUrl?: string;
  /** The document's source file, named in errors */
  source: string;
};

const createUrlResolver =
  ({ url, assetsUrl }: NormalizeOptions) =>
  (target: string): string => {
    if (/^[a-z][a-z\d+.-]*:/i.test(target) || target.startsWith("//")) return target;
    if (/^[/#?]/.test(target)) return new URL(target, url).href;
    return assetsUrl ? new URL(target, assetsUrl).href : target;
  };

const normalizeExpression = (node: MdxExpression): RootContent[] => {
  const result = evaluateProgram(node.data?.estree);
  if (result && "empty" in result) return [];
  if (result && typeof result.value === "string") {
    return node.type === "mdxFlowExpression"
      ? [paragraph([text(result.value)])]
      : [text(result.value)];
  }
  throw new Error(`no markdown equivalent for the expression {${node.value}}`);
};

/** Trims whitespace left at either end of a paragraph, e.g. after an icon before its text was dropped. */
const trimParagraph = (node: Paragraph): void => {
  const first = node.children.at(0);
  if (first?.type === "text") first.value = first.value.trimStart();
  const last = node.children.at(-1);
  if (last?.type === "text") last.value = last.value.trimEnd();
};

const normalizeChildren = (parent: Parent, context: JsxContext): void => {
  parent.children = parent.children.flatMap((node) => normalizeNode(node, context));
};

const normalizeElement = (
  element: JsxElement,
  context: JsxContext,
  standalone: boolean,
): RootContent[] => {
  normalizeChildren(element, context);

  const handler = element.name ? jsxHandlers[element.name] : undefined;
  if (handler) return handler(element, { ...context, standalone });
  if (!element.name || /^[a-z]/.test(element.name)) return element.children;
  throw new Error(
    `no markdown mapping for <${element.name}>; add one to lib/content/components.ts`,
  );
};

const normalizeNode = (node: RootContent, context: JsxContext): RootContent[] => {
  switch (node.type) {
    case "mdxjsEsm":
      return [];

    case "mdxFlowExpression":
    case "mdxTextExpression":
      return normalizeExpression(node);

    case "mdxJsxFlowElement":
      return normalizeElement(node, context, true);

    case "mdxJsxTextElement":
      return normalizeElement(node, context, false);

    case "paragraph": {
      // A paragraph holding nothing but one element (e.g. `<PageTitle>Uses</PageTitle>` on its own line) stands for
      // that element on its own line
      const content = node.children.filter(
        (child) => !(child.type === "text" && !child.value.trim()),
      );
      const [only] = content;
      if (content.length === 1 && only?.type === "mdxJsxTextElement") {
        return normalizeElement(only, context, true);
      }

      normalizeChildren(node, context);
      trimParagraph(node);
      return isEmptyParagraph(node) ? [] : [node];
    }

    case "code":
      // Options after the language (e.g. `showLineNumbers`) only mean something to this site's code blocks
      node.meta = null;
      return [node];

    case "link":
    case "image":
    case "definition":
      node.url = context.resolveUrl(node.url);
      if ("children" in node) normalizeChildren(node, context);
      return [node];

    default:
      if ("children" in node) normalizeChildren(node, context);
      return [node];
  }
};

/**
 * Rewrites MDX into plain markdown: drops imports, exports and comments, turns JSX elements into their markdown
 * equivalents (see lib/content/components.ts) and makes every URL absolute.
 */
const remarkNormalizeMdx: Plugin<[NormalizeOptions], Root> = (options) => (tree) => {
  if (!URL.canParse(options.url)) {
    throw new Error(
      `[lib/content] ${options.source}: "${options.url}" isn't an absolute URL (is NEXT_PUBLIC_BASE_URL set?)`,
    );
  }

  const context: JsxContext = { resolveUrl: createUrlResolver(options) };

  try {
    normalizeChildren(tree, context);
  } catch (error) {
    throw new Error(
      `[lib/content] ${options.source}: ${error instanceof Error ? error.message : String(error)}`,
      {
        cause: error,
      },
    );
  }
};

/** Removes every node that passes `test`, along with any paragraph left empty by it. */
const removeNodes = (parent: Parent, test: (node: RootContent) => boolean): void => {
  parent.children = parent.children.flatMap((node) => {
    if (test(node)) return [];
    if ("children" in node) removeNodes(node, test);
    return isEmptyParagraph(node) ? [] : [node];
  });
};

/** Starts a unified pipeline that parses an MDX body and normalizes it into plain markdown. */
const createNormalizer = (options: NormalizeOptions) =>
  unified().use(remarkParse).use(remarkMdx).use(remarkGfm).use(remarkNormalizeMdx, options);

export type { NormalizeOptions };
export { createNormalizer, removeNodes };
