import type { PhrasingContent } from "mdast";

import siteConfig from "@/lib/config/site";
import { toMarkdown } from "@/lib/content/markdown";
import { heading, link, list, paragraph, text } from "@/lib/content/mdast";
import { POSTS_DIR } from "@/lib/content/paths";
import { getMarkdownDocuments, type MarkdownDocument } from "@/lib/data/markdown";
import { toMarkdownPath } from "@/lib/markdown-paths";

const code = (value: string): PhrasingContent => ({ type: "inlineCode", value });

const toItem = ({ path, title, description }: MarkdownDocument): PhrasingContent[] => [
  link(`${process.env.NEXT_PUBLIC_BASE_URL || ""}${toMarkdownPath(path)}`, title),
  ...(description ? [text(`: ${description}`)] : []),
];

/** An index of the site's markdown versions, for LLMs and agents, in the llms.txt format (https://llmstxt.org). */
export const GET = async (): Promise<Response> => {
  const documents = getMarkdownDocuments();
  const isNote = (document: MarkdownDocument): boolean =>
    document.path.startsWith(`/${POSTS_DIR}/`);

  const body = toMarkdown({
    type: "root",
    children: [
      heading(1, siteConfig.name),
      { type: "blockquote", children: [paragraph([text(siteConfig.description)])] },
      paragraph([
        text(
          "Every link below is the markdown version of a page. A page that has one serves it at its URL plus ",
        ),
        code(".md"),
        text(" ("),
        code("/index.md"),
        text(" for the home page), and at its own URL to requests that prefer "),
        code("text/markdown"),
        text(" in their "),
        code("Accept"),
        text(" header."),
      ]),
      heading(2, "Pages"),
      list(documents.filter((document) => !isNote(document)).map(toItem)),
      heading(2, "Notes"),
      list(documents.filter(isNote).map(toItem)),
    ],
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
