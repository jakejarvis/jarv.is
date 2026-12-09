import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

import { text } from "@/lib/content/mdast";
import { createNormalizer } from "@/lib/content/normalize";
import type { NormalizeOptions } from "@/lib/content/normalize";

type MarkdownOptions = NormalizeOptions & {
  /** Fields for the YAML frontmatter that opens the document; undefined ones are left out */
  frontmatter: Record<string, string | string[] | undefined>;
  /** A markdown title to open the body with, for sources whose title lives only in their frontmatter */
  heading?: string;
};

// Stringifies without remark-mdx, whose serializer would escape every `{` and `<` in the text
const stringifier = unified().use(remarkGfm).use(remarkStringify, {
  bullet: "-",
  emphasis: "_",
  fences: true,
  rule: "-",
});

const toYaml = (fields: MarkdownOptions["frontmatter"]): string =>
  Object.entries(fields)
    .filter((entry): entry is [string, string | string[]] => entry[1] !== undefined)
    // JSON strings and arrays are valid YAML
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n");

/** Renders an MDX body as a standalone plain markdown document, for agents and other non-browser readers. */
const contentToMarkdown = async (
  content: string,
  { frontmatter, heading, ...options }: MarkdownOptions,
): Promise<string> => {
  const normalizer = createNormalizer(options);
  const tree = await normalizer.run(normalizer.parse(content));

  if (heading) {
    const [title] = unified().use(remarkParse).parse(heading).children;
    tree.children.unshift({
      type: "heading",
      depth: 1,
      children: title?.type === "paragraph" ? title.children : [text(heading)],
    });
  }

  return `---\n${toYaml(frontmatter)}\n---\n\n${stringifier.stringify(tree)}`;
};

export { contentToMarkdown };
