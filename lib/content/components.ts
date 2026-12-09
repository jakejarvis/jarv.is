import type { PhrasingContent, RootContent } from "mdast";

import {
  getAttribute,
  getStringAttribute,
  link,
  paragraph,
  requireStringAttribute,
  toPhrasing,
} from "@/lib/content/mdast";
import type { JsxElement } from "@/lib/content/mdast";

type JsxContext = {
  /** Resolves a URL written in the document to an absolute one */
  resolveUrl: (url: string) => string;
};

type JsxHandlerContext = JsxContext & {
  /** Whether the element stood on its own line, rather than within text */
  standalone: boolean;
};

/** Turns a JSX element, whose children are already plain markdown, into plain markdown. */
type JsxHandler = (element: JsxElement, context: JsxHandlerContext) => RootContent[];

/** Places phrasing content where the element stood: in a paragraph of its own if it was on its own line. */
const inPlace = (standalone: boolean, nodes: PhrasingContent[]): RootContent[] =>
  standalone ? [paragraph(nodes)] : nodes;

const drop: JsxHandler = () => [];

/**
 * How each JSX element used in MDX becomes plain markdown. Lowercase (HTML) elements missing from here are unwrapped
 * to their children; a capitalized component missing from here fails the build, so new embeds can't silently vanish.
 */
const jsxHandlers: Record<string, JsxHandler> = {
  // Embeds become links to what they embed
  Tweet: (element, { standalone }) =>
    inPlace(standalone, [
      link(
        `https://x.com/i/status/${requireStringAttribute(element, "id")}`,
        "View this post on X",
      ),
    ]),
  YouTube: (element, { standalone }) =>
    inPlace(standalone, [
      link(
        `https://www.youtube.com/watch?v=${requireStringAttribute(element, "id")}`,
        getStringAttribute(element, "title") ?? "Watch on YouTube",
      ),
    ]),
  Gist: (element, { standalone }) => {
    const id = requireStringAttribute(element, "id");
    const file = getStringAttribute(element, "file");
    const anchor = file ? `#file-${file.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "";
    return inPlace(standalone, [
      link(
        `https://gist.github.com/${id}${anchor}`,
        file ? `${file} (GitHub Gist)` : "GitHub Gist",
      ),
    ]);
  },
  CodePen: (element, { standalone }) =>
    inPlace(standalone, [
      link(
        `https://codepen.io/${requireStringAttribute(element, "username")}/pen/${requireStringAttribute(element, "id")}`,
        getStringAttribute(element, "title") ?? "View on CodePen",
      ),
    ]),
  Video: (element, { standalone }) => {
    const src = getAttribute(element, "src");
    const files = (Array.isArray(src) ? src : [src]).filter(
      (file): file is string => typeof file === "string",
    );
    const video = files.find((file) => !file.endsWith(".vtt"));
    if (!video) throw new Error(`<Video> needs a video file in its "src" attribute`);
    return inPlace(standalone, [link(video, "Watch the video")]);
  },
  iframe: (element, { standalone }) => {
    const src = requireStringAttribute(element, "src");
    return inPlace(standalone, [link(src, getStringAttribute(element, "title") ?? src)]);
  },
  OctocatLink: (element, { standalone }) =>
    inPlace(standalone, [
      link(`https://github.com/${requireStringAttribute(element, "repo")}`, "GitHub"),
    ]),

  // Wrappers whose content carries over as is
  ImageDiff: (element) => element.children,
  PageTitle: (element, { resolveUrl }) => {
    const children = toPhrasing(element.children);
    const href = getStringAttribute(element, "href");
    return [
      {
        type: "heading",
        depth: 1,
        children: href ? [link(resolveUrl(href), children)] : children,
      },
    ];
  },

  // Decoration and page-specific widgets, with no content to carry over
  PageStyles: drop,
  Terminal: drop,
  WarningMarquee: drop,
  Win95Icon: drop,
  svg: drop,
};

export type { JsxContext };
export { jsxHandlers };
