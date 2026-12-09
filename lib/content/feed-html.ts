import type { Root } from "mdast";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkRehype from "remark-rehype";
import remarkSmartypants from "remark-smartypants";
import type { Plugin } from "unified";

import { createNormalizer, removeNodes } from "@/lib/content/normalize";
import type { NormalizeOptions } from "@/lib/content/normalize";

const remarkRemoveImages: Plugin<[], Root> = () => (tree) => {
  removeNodes(tree, (node) => node.type === "image");
};

/** Renders an MDX body to the sanitized HTML used in RSS and Atom feed items. */
const contentToFeedHtml = async (content: string, options: NormalizeOptions): Promise<string> => {
  const parsedContent = await createNormalizer(options)
    .use(remarkRemoveImages)
    .use(remarkSmartypants)
    .use(remarkRehype)
    .use(rehypeSanitize, {
      tagNames: [
        "p",
        "a",
        "em",
        "strong",
        "code",
        "pre",
        "blockquote",
        "del",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "ul",
        "ol",
        "li",
        "hr",
      ],
    })
    .use(rehypeStringify)
    .process(content);

  return parsedContent.toString().trim();
};

export { contentToFeedHtml };
