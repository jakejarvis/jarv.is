import { getPostStats } from "@/lib/data/stats";

const numberFormatter = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

/**
 * Placeholder shown while the stats for a post are loading; reserves the column's width.
 */
const PostStatsSkeleton = () => (
  <span aria-hidden="true" className="invisible tabular-nums">
    0,000
  </span>
);

/**
 * Displays a post's view count as plain muted text.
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
    <span className="tabular-nums" title={`${formatted} views`}>
      {formatted}
      <span className="sr-only"> views</span>
    </span>
  );
};

export { PostStats, PostStatsSkeleton };
