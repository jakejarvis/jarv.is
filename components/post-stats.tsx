import { IconEye } from "@tabler/icons-react";

import { SkeletonText } from "@/components/ui/skeleton";
import { getPostStats } from "@/lib/data/stats";

const numberFormatter = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

/**
 * Placeholder shown while the stats for a post are loading: the eye shows straight away, so the column already reads
 * as views, and only the number shimmers.
 */
const PostStatsSkeleton = () => (
  <span aria-hidden="true" className="inline-flex items-baseline gap-1 tabular-nums">
    <IconEye stroke={1.5} className="size-3.5 shrink-0 self-center" />
    <SkeletonText chars={5.5} />
  </span>
);

/**
 * Displays a post's view count as muted text behind an eye, so the bare number reads as views.
 * Every instance shares one cached getPostStats() result.
 */
const PostStats = async ({ slug }: { slug: string }) => {
  const { views } = await getPostStats();
  const viewCount = views[slug] ?? 0;

  if (viewCount === 0) {
    return null;
  }

  const formatted = numberFormatter.format(viewCount);

  return (
    <span className="inline-flex items-baseline gap-1 tabular-nums" title={`${formatted} views`}>
      <IconEye stroke={1.5} className="size-3.5 shrink-0 self-center" aria-hidden="true" />
      {formatted}
      <span className="sr-only"> views</span>
    </span>
  );
};

export { PostStats, PostStatsSkeleton };
