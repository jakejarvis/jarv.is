import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import remarkSmartypants from "remark-smartypants";
import { unified } from "unified";

/** Renders a markdown title to HTML, keeping only inline code and emphasis. */
const titleToHtml = async (title: string): Promise<string> => {
  const parsedTitle = await unified()
    .use(remarkParse)
    .use(remarkSmartypants)
    .use(remarkRehype)
    .use(rehypeSanitize, {
      tagNames: ["code", "em", "strong"],
    })
    .use(rehypeStringify)
    .process(title);

  return parsedTitle.toString().trim();
};

export { titleToHtml };
