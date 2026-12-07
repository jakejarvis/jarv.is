import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import Link from "next/link";

import { CodeBlock } from "@/components/code-block";
import { ImageDiff } from "@/components/image-diff";
import { CodePen } from "@/components/third-party/codepen";
import { Gist } from "@/components/third-party/gist";
import { Tweet } from "@/components/third-party/tweet";
import { YouTube } from "@/components/third-party/youtube";
import { Video } from "@/components/video";
import { cn } from "@/lib/utils";

export const useMDXComponents = (components: MDXComponents): MDXComponents => {
  return {
    ...components,
    // wraps the whole compiled document, on standalone MDX pages and notes alike
    wrapper: ({ children }: { children?: React.ReactNode }) => (
      <div className="prose">{children}</div>
    ),
    a: ({ href, rel, target, children, ...rest }: React.ComponentProps<typeof Link>) => {
      const isExternal = typeof href === "string" && !["/", "#"].includes(href[0]);
      if (isExternal) {
        return (
          <a href={href} rel={rel || "noopener noreferrer"} target={target || "_blank"} {...rest}>
            {children}
          </a>
        );
      }
      return (
        <Link href={href} rel={rel} target={target} {...rest}>
          {children}
        </Link>
      );
    },
    // keeps the heading's text one flex item beside .section-heading's rule
    h2: ({ children, ...rest }: React.ComponentProps<"h2">) => (
      <h2 {...rest}>
        <span>{children}</span>
      </h2>
    ),
    pre: CodeBlock,
    img: ({ src, alt, className, ...rest }: React.ComponentProps<typeof Image>) => {
      const imageWidth =
        typeof src === "object" && "width" in src && src.width > 896 ? 896 : undefined;
      const imageHeight =
        imageWidth && typeof src === "object" && "width" in src && "height" in src
          ? Math.round((src.height / src.width) * imageWidth)
          : undefined;

      return (
        <Image
          src={src}
          alt={alt}
          width={imageWidth}
          height={imageHeight}
          className={cn(
            "mx-auto block h-auto max-w-full rounded-md",
            "[&+em]:-mt-4 [&+em]:block [&+em]:text-center [&+em]:text-[0.875em] [&+em]:leading-normal [&+em]:font-medium [&+em]:text-muted-foreground [&+em]:not-italic",
            className,
          )}
          {...rest}
        />
      );
    },

    // React components and embeds:
    Video,
    ImageDiff,
    Tweet,
    YouTube,
    Gist,
    CodePen,
  };
};
