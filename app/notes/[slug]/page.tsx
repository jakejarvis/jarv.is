import { IconMessage } from "@tabler/icons-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "react-schemaorg";
import type { BlogPosting, BreadcrumbList } from "schema-dts";

import avatarImg from "@/app/avatar.jpg";
import { CommentCount, CommentCountSkeleton } from "@/components/comment-count";
import { Comments } from "@/components/comments/comments";
import { CommentsSkeleton } from "@/components/comments/comments-skeleton";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { ViewCounter } from "@/components/view-counter";
import authorConfig from "@/lib/config/author";
import siteConfig from "@/lib/config/site";
import { createMetadata } from "@/lib/metadata";
import { getPost, getSlugs, POSTS_DIR } from "@/lib/posts";

import { size as ogImageSize } from "./opengraph-image";

export const generateStaticParams = () => {
  const slugs = getSlugs();

  return slugs.map((slug) => ({
    slug,
  }));
};

export const generateMetadata = async ({
  params,
}: PageProps<"/notes/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  const post = getPost(slug);

  return createMetadata({
    title: post?.title,
    description: post?.description,
    canonical: `/${POSTS_DIR}/${slug}`,
    openGraph: {
      type: "article",
      authors: [authorConfig.name],
      tags: post?.tags,
      publishedTime: post?.date,
      modifiedTime: post?.date,
    },
    twitter: {
      card: "summary_large_image",
    },
  });
};

const Post = async ({ params }: Pick<PageProps<"/notes/[slug]">, "params">) => {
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
            // Defined in app/layout.tsx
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

      <header className="mb-section flex flex-col gap-1.5">
        <h1
          dangerouslySetInnerHTML={{ __html: post.htmlTitle || post.title }}
          className="text-lg font-medium text-balance"
        />

        <p className="text-sm text-muted-foreground tabular-nums">
          <Link href="/" rel="author" className="inline-flex items-baseline gap-1.5 link-subtle">
            <Image
              src={avatarImg}
              alt=""
              width={32}
              height={32}
              quality={75}
              loading="eager"
              className="size-4 shrink-0 self-center rounded-full outline-1 -outline-offset-1 outline-foreground/10"
            />
            {authorConfig.name}
          </Link>
          {"\u00a0· "}
          <time
            dateTime={formattedDates.dateISO}
            title={formattedDates.dateTitle}
            suppressHydrationWarning
          >
            {formattedDates.dateDisplay}
          </time>
          {"\u00a0· "}
          <ViewCounter slug={`${POSTS_DIR}/${post.slug}`} />
          {!post.noComments && (
            <>
              {"\u00a0· "}
              <Link
                href={`/${POSTS_DIR}/${post.slug}#comments`}
                className="inline-flex items-baseline gap-1 transition-colors duration-120 ease-out hover:text-foreground"
              >
                <IconMessage
                  stroke={1.5}
                  className="size-3.5 shrink-0 self-center"
                  aria-hidden="true"
                />
                <Suspense fallback={<CommentCountSkeleton />}>
                  <CommentCount slug={`${POSTS_DIR}/${post.slug}`} />
                </Suspense>
              </Link>
            </>
          )}
        </p>
      </header>

      {/* Turns on the dock's reading progress, which follows this article (see globals.css) */}
      <article data-reading-progress>
        <MDXContent />
      </article>

      <p className="mt-10 text-sm text-muted-foreground">
        Content licensed under{" "}
        <Link href="/license" className="link-subtle">
          {siteConfig.license}
        </Link>
        .{" "}
        <a
          href={`https://github.com/${process.env.NEXT_PUBLIC_GITHUB_REPO}/blob/main/${POSTS_DIR}/${post.slug}/index.mdx`}
          target="_blank"
          rel="noopener noreferrer"
          className="link-subtle"
        >
          Improve this post on GitHub
        </a>
        .
      </p>

      <section
        id="comments"
        aria-labelledby="comments-heading"
        className="isolate mt-section w-full scroll-mt-12"
      >
        <h2 id="comments-heading" tabIndex={-1} className="section-heading">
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

const PostSkeleton = () => (
  <div aria-busy="true">
    <span className="sr-only">Loading note</span>
    <div className="mb-section flex flex-col gap-1.5">
      <p className="text-lg font-medium">
        <SkeletonText chars={30} className="max-w-full" />
      </p>
      <p className="text-sm">
        <SkeletonText chars={40} className="max-w-full" />
      </p>
    </div>
    <div className="flex flex-col gap-3">
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-2/3" />
    </div>
  </div>
);

const Page = ({ params }: PageProps<"/notes/[slug]">) => (
  <>
    <Breadcrumb parent={{ name: "Notes", href: `/${POSTS_DIR}` }} />
    <Suspense fallback={<PostSkeleton />}>
      <Post params={params} />
    </Suspense>
  </>
);

export default Page;
