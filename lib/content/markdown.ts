import type { Root } from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

import { text } from "@/lib/content/mdast";
import { createNormalizer } from "@/lib/content/normalize";
import type { NormalizeOptions } from "@/lib/content/normalize";

type DocumentOptions = {
  /** Fields for the YAML frontmatter that opens the document; undefined ones are left out */
  frontmatter: Record<string, string | string[] | undefined>;
  /** A markdown title to open the body with, for sources whose title lives only in their frontmatter */
  heading?: string;
};

type MarkdownOptions = NormalizeOptions & DocumentOptions;

/** What can follow `&` to make a character reference, like `&amp;`, `&#38;` or `&#x26;`. */
const CHARACTER_REFERENCE = "(?:#\\d+|#[Xx][\\dA-Fa-f]+|[A-Za-z][A-Za-z\\d]*);";

// Stringifies without remark-mdx, whose serializer would escape every `{` and `<` in the text
const stringifier = unified()
  .use(remarkGfm)
  .use(remarkStringify, {
    bullet: "-",
    emphasis: "_",
    fences: true,
    rule: "-",
    handlers: {
      // The default rules escape `&` before any letter, so `?a=1&b=2` in a URL comes out as `?a=1\&b=2`; escape it
      // only where it would actually start a character reference. The rules are swapped for new objects, since the
      // default ones are shared module state that caches its compiled regex.
      root: (node, _parent, state, info) => {
        state.unsafe = state.unsafe.map((rule) =>
          rule.character === "&"
            ? { character: "&", after: CHARACTER_REFERENCE, inConstruct: rule.inConstruct }
            : rule,
        );
        return state.containerFlow(node, info);
      },
    },
  });

const toYaml = (fields: DocumentOptions["frontmatter"]): string =>
  Object.entries(fields)
    .filter((entry): entry is [string, string | string[]] => entry[1] !== undefined)
    // JSON strings and arrays are valid YAML
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n");

/** Stringifies a markdown tree. */
const toMarkdown = (tree: Root): string => stringifier.stringify(tree);

/** Stringifies a markdown tree as a standalone document: YAML frontmatter, then an optional title, then the body. */
const toMarkdownDocument = (tree: Root, { frontmatter, heading }: DocumentOptions): string => {
  if (heading) {
    const [title] = unified().use(remarkParse).parse(heading).children;
    tree.children.unshift({
      type: "heading",
      depth: 1,
      children: title?.type === "paragraph" ? title.children : [text(heading)],
    });
  }

  return `---\n${toYaml(frontmatter)}\n---\n\n${toMarkdown(tree)}`;
};

/** Renders an MDX body as a standalone plain markdown document, for agents and other non-browser readers. */
const contentToMarkdown = async (
  content: string,
  { frontmatter, heading, ...options }: MarkdownOptions,
): Promise<string> => {
  const normalizer = createNormalizer(options);
  const tree = await normalizer.run(normalizer.parse(content));
  return toMarkdownDocument(tree, { frontmatter, heading });
};

export { contentToMarkdown, toMarkdown, toMarkdownDocument };
