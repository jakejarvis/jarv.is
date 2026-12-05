import { connection } from "next/server";

import { getCommentCount } from "@/lib/data/comments";

const numberFormatter = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

const CommentCount = async ({ slug }: { slug: string }) => {
  // render per-request (as a dynamic hole) so the post's static shell keeps its long cache lifetime
  await connection();
  const count = await getCommentCount(slug);

  if (count === 0) {
    return "Comments";
  }

  return `${numberFormatter.format(count)} ${count === 1 ? "comment" : "comments"}`;
};

export { CommentCount };
