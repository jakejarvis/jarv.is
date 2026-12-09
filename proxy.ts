import { type NextRequest, NextResponse } from "next/server";

import { hasMarkdown, toMarkdownPath, toMarkdownRoute } from "@/lib/markdown-paths";

/** The quality an Accept header gives a media type: its most specific matching range's q, or 0 if none matches. */
const quality = (accept: string, type: string): number => {
  const [major] = type.split("/");
  let best = { specificity: -1, q: 0 };

  for (const range of accept.split(",")) {
    const [mediaRange = "", ...params] = range.split(";").map((part) => part.trim().toLowerCase());
    const specificity =
      mediaRange === type ? 2 : mediaRange === `${major}/*` ? 1 : mediaRange === "*/*" ? 0 : -1;
    if (specificity <= best.specificity) continue;

    const q = Number(params.find((param) => param.startsWith("q="))?.slice(2) ?? 1);
    best = { specificity, q: Number.isFinite(q) ? q : 0 };
  }

  return best.q;
};

/**
 * Content negotiation for markdown: a request for a page that has a markdown version, whose Accept header ranks
 * text/markdown at least as high as text/html, gets the markdown at the page's own URL.
 */
export const proxy = (request: NextRequest): NextResponse => {
  const { pathname } = request.nextUrl;
  const accept = request.headers.get("accept") ?? "";
  const markdownQuality = quality(accept, "text/markdown");

  if (
    !hasMarkdown(pathname) ||
    markdownQuality === 0 ||
    markdownQuality < quality(accept, "text/html")
  ) {
    return NextResponse.next();
  }

  const response = NextResponse.rewrite(new URL(toMarkdownRoute(pathname), request.url));
  // The HTML at this URL doesn't vary on Accept, so caches keep a single entry for it (the CDN rewrites before its
  // cache), while this marks the markdown as a variant no cache should hand to a browser
  response.headers.set("Vary", "Accept");
  response.headers.set("Content-Location", toMarkdownPath(pathname));
  return response;
};

// Only requests that mention text/markdown in their Accept header run the proxy at all
export const config = {
  matcher: [
    {
      source: "/((?!_next/|api/|md/).*)",
      has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
    },
  ],
};
