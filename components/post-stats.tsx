import { IconEye } from "@tabler/icons-react";

import { getPostStats } from "@/lib/data/stats";

const numberFormatter = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

/**
 * Placeholder shown while the stats for a post are loading; reserves the column's width.
 */
const PostStatsSkeleton = () => (
  <span aria-hidden="true" className="invisible inline-flex items-center gap-1 tabular-nums">
    <IconEye stroke={1.5} className="size-3.5 shrink-0" />
    0,000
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
    <span className="inline-flex items-center gap-1 tabular-nums" title={`${formatted} views`}>
      <IconEye stroke={1.5} className="size-3.5 shrink-0" aria-hidden="true" />
      {formatted}
      <span className="sr-only"> views</span>
    </span>
  );
};

export { PostStats, PostStatsSkeleton };
