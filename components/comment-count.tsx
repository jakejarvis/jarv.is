import { connection } from "next/server";

import { SkeletonText } from "@/components/ui/skeleton";
import { getCommentCount } from "@/lib/data/comments";
import { formatCount, formatNumber, pluralize } from "@/lib/format";

// just the number: the byline puts the icon in front of it, outside the Suspense boundary, so it shows straight away
const CommentCount = async ({ slug }: { slug: string }) => {
  // render per-request (as a dynamic hole) so the post's static shell keeps its long cache lifetime
  await connection();
  const count = await getCommentCount(slug);
  return (
    <span title={formatCount(count, "comment")}>
      {formatNumber(count)}
      <span className="sr-only"> {pluralize(count, "comment")}</span>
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
