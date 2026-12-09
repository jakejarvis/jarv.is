import type { Post } from "content-collections";
import { Suspense } from "react";

import { IntentLink } from "@/components/intent-link";
import { PageTitle } from "@/components/layout/page-title";
import { PostStats, PostStatsSkeleton } from "@/components/post-stats";
import pagesConfig from "@/lib/config/pages";
import { POSTS_DIR } from "@/lib/content/paths";
import { createMetadata } from "@/lib/metadata";
import { getPosts } from "@/lib/posts";

export const metadata = createMetadata({
  title: pagesConfig.notes.title,
  description: pagesConfig.notes.description,
  canonical: `/${POSTS_DIR}`,
});

type FormattedPost = Post & {
  dateISO: string;
  dateTitle: string;
  dateDisplay: string;
};

const groupPostsByYear = (): [string, FormattedPost[]][] => {
  const postsByYear = new Map<string, FormattedPost[]>();

  // Posts arrive reverse chronologically, and Map keeps insertion order, so years come out newest first
  for (const post of getPosts()) {
    const d = new Date(post.date);
    const year = String(d.getUTCFullYear());

    const yearPosts = postsByYear.get(year) ?? [];
    yearPosts.push({
      ...post,
      dateISO: d.toISOString(),
      dateTitle: d.toLocaleString("en-US", {
        timeZone: "UTC",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }),
      dateDisplay: d.toLocaleDateString("en-US", {
        timeZone: "UTC",
        month: "short",
        day: "numeric",
      }),
    });
    postsByYear.set(year, yearPosts);
  }

  return [...postsByYear.entries()];
};

const Page = () => (
  <>
    <PageTitle>{pagesConfig.notes.title}</PageTitle>

    <div className="flex flex-col gap-section">
      {groupPostsByYear().map(([year, yearPosts]) => (
        <section key={year} aria-labelledby={`year-${year}`}>
          <h2 id={`year-${year}`} className="section-heading tabular-nums">
            {year}
          </h2>
          <ul className="flex flex-col gap-list">
            {yearPosts.map(({ slug, dateISO, dateTitle, dateDisplay, title, htmlTitle }) => (
              <li key={slug} className="flex items-baseline gap-4">
                <time
                  dateTime={dateISO}
                  title={dateTitle}
                  className="w-16 shrink-0 whitespace-nowrap text-muted-foreground tabular-nums"
                  suppressHydrationWarning
                >
                  {dateDisplay}
                </time>
                <IntentLink
                  href={`/${POSTS_DIR}/${slug}`}
                  dangerouslySetInnerHTML={{ __html: htmlTitle || title }}
                  className="min-w-0 flex-1 underline decoration-transparent decoration-1 underline-offset-2 transition-[text-decoration-color] duration-120 ease-out hover:decoration-foreground"
                />
                <span className="hidden shrink-0 text-right text-muted-foreground sm:block">
                  <Suspense fallback={<PostStatsSkeleton />}>
                    <PostStats slug={`${POSTS_DIR}/${slug}`} />
                  </Suspense>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </>
);

export default Page;
