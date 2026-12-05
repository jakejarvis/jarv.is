import { IconMessage } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "react-schemaorg";
import type { BlogPosting, BreadcrumbList } from "schema-dts";

import { CommentCount, CommentCountSkeleton } from "@/components/comment-count";
import { Comments } from "@/components/comments/comments";
import { CommentsSkeleton } from "@/components/comments/comments-skeleton";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ViewCounter } from "@/components/view-counter";
import authorConfig from "@/lib/config/author";
import siteConfig from "@/lib/config/site";
import { createMetadata } from "@/lib/metadata";
import { getFrontMatter, getPost, getSlugs, POSTS_DIR } from "@/lib/posts";

import { size as ogImageSize } from "./opengraph-image";

export const instant = false;

export const generateStaticParams = () => {
  const slugs = getSlugs();

  // map slugs into a static paths object required by next.js
  return slugs.map((slug) => ({
    slug,
  }));
};

export const generateMetadata = async ({
  params,
}: PageProps<"/notes/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  const frontmatter = getFrontMatter(slug);

  return createMetadata({
    title: frontmatter?.title,
    description: frontmatter?.description,
    canonical: `/${POSTS_DIR}/${slug}`,
    openGraph: {
      type: "article",
      authors: [authorConfig.name],
      tags: frontmatter?.tags,
      publishedTime: frontmatter?.date,
      modifiedTime: frontmatter?.date,
    },
    twitter: {
      card: "summary_large_image",
    },
  });
};

const Page = async ({ params }: PageProps<"/notes/[slug]">) => {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const d = new Date(post.date);
  const formattedDates = {
    dateISO: d.toISOString(),
    dateTitle: d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }),
    dateDisplay: d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  };

  const { default: MDXContent } = await import(`../../../${POSTS_DIR}/${slug}/index.mdx`);

  return (
    <>
      <JsonLd<BlogPosting>
        item={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          url: post.permalink,
          image: {
            "@type": "ImageObject",
            contentUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/${POSTS_DIR}/${post.slug}/opengraph-image`,
            width: `${ogImageSize.width}`,
            height: `${ogImageSize.height}`,
          },
          keywords: post.tags?.join(", "),
          datePublished: post.date,
          dateModified: post.date,
          inLanguage: process.env.NEXT_PUBLIC_SITE_LOCALE,
          license: `https://spdx.org/licenses/${siteConfig.license}.html`,
          author: {
            // defined in app/layout.tsx
            "@id": `${process.env.NEXT_PUBLIC_BASE_URL}/#person`,
          },
        }}
      />

      <JsonLd<BreadcrumbList>
        item={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: siteConfig.name,
              item: `${process.env.NEXT_PUBLIC_BASE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Notes",
              item: `${process.env.NEXT_PUBLIC_BASE_URL}/${POSTS_DIR}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: post.title,
              item: post.permalink,
            },
          ],
        }}
      />

      <Breadcrumb parent={{ name: "Notes", href: `/${POSTS_DIR}` }} />

      <header className="mb-8 flex flex-col gap-1">
        <h1 className="text-lg font-medium text-balance">
          <Link
            href={`/${POSTS_DIR}/${post.slug}`}
            dangerouslySetInnerHTML={{
              __html: post.htmlTitle || post.title,
            }}
            className="text-foreground"
          />
        </h1>

        <p className="text-sm text-muted-foreground tabular-nums">
          <Link href="/" rel="author" className="link-subtle">
            {authorConfig.name}
          </Link>
          {" · "}
          <time
            dateTime={formattedDates.dateISO}
            title={formattedDates.dateTitle}
            suppressHydrationWarning
          >
            {formattedDates.dateDisplay}
          </time>
          {" · "}
          <ViewCounter slug={`${POSTS_DIR}/${post.slug}`} />
          {!post.noComments && (
            <>
              {" · "}
              {/* the underline runs under the number only, not the icon or the gap beside it */}
              <Link
                href={`/${POSTS_DIR}/${post.slug}#comments`}
                className="group/comments inline-flex items-baseline gap-1"
              >
                <IconMessage
                  stroke={1.5}
                  className="size-3.5 shrink-0 self-center"
                  aria-hidden="true"
                />
                <span className="link-subtle group-hover/comments:decoration-current">
                  <Suspense fallback={<CommentCountSkeleton />}>
                    <CommentCount slug={`${POSTS_DIR}/${post.slug}`} />
                  </Suspense>
                </span>
              </Link>
            </>
          )}
        </p>
      </header>

      {/* names the timeline the dock's reading progress follows (see reading-progress in globals.css) */}
      <article className="markdown [view-timeline-name:--article]">
        <MDXContent />
      </article>

      <p className="mt-10 text-sm text-muted-foreground">
        <a
          href={`https://github.com/${process.env.NEXT_PUBLIC_GITHUB_REPO}/blob/main/${POSTS_DIR}/${post.slug}/index.mdx`}
          target="_blank"
          rel="noopener noreferrer"
          className="link-subtle"
        >
          Improve this post on GitHub
        </a>
      </p>

      <section
        id="comments"
        aria-labelledby="comments-heading"
        className="isolate mt-section w-full scroll-mt-12"
      >
        <h2 id="comments-heading" className="section-heading">
          Comments
        </h2>
        {post.noComments ? (
          <p className="text-muted-foreground">Comments are closed.</p>
        ) : (
          <Suspense fallback={<CommentsSkeleton />}>
            <Comments slug={`${POSTS_DIR}/${post.slug}`} />
          </Suspense>
        )}
      </section>
    </>
  );
};

export default Page;
