import { connection } from "next/server";

import { SkeletonText } from "@/components/ui/skeleton";
import { getCommentCount } from "@/lib/data/comments";

const numberFormatter = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

// just the number: the byline puts the icon in front of it, outside the Suspense boundary, so it shows straight away
const CommentCount = async ({ slug }: { slug: string }) => {
  // render per-request (as a dynamic hole) so the post's static shell keeps its long cache lifetime
  await connection();
  const count = await getCommentCount(slug);
  const label = `${numberFormatter.format(count)} ${count === 1 ? "comment" : "comments"}`;

  return (
    <span title={label}>
      {numberFormatter.format(count)}
      <span className="sr-only"> {count === 1 ? "comment" : "comments"}</span>
    </span>
  );
};

// stands in for the count while it streams in
const CommentCountSkeleton = () => (
  <span aria-busy="true">
    <SkeletonText chars={2} />
    <span className="sr-only">Loading comments</span>
  </span>
);

export { CommentCount, CommentCountSkeleton };
