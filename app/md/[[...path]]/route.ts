import { getMarkdownDocument, getMarkdownDocuments } from "@/lib/data/markdown";

export const generateStaticParams = (): { path: string[] }[] =>
  getMarkdownDocuments().map((document) => ({
    path: document.path.split("/").filter(Boolean),
  }));

/**
 * Serves the markdown version of a page, e.g. /md/notes/dark-mode, which the rewrites in next.config.ts also serve at
 * /notes/dark-mode.md (and the home page's at /index.md).
 */
export const GET = async (
  _request: Request,
  { params }: RouteContext<"/md/[[...path]]">,
): Promise<Response> => {
  const { path = [] } = await params;
  const document = getMarkdownDocument(`/${path.join("/")}`);

  if (!document) {
    return new Response("Not found\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(await document.render(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${document.permalink}>; rel="canonical"`,
    },
  });
};
