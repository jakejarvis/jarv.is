"use client";

import { IconEye } from "@tabler/icons-react";
import { useEffect, useState } from "react";

import { SkeletonText } from "@/components/ui/skeleton";
import { incrementViews } from "@/lib/server/views";

const numberFormatter = new Intl.NumberFormat(process.env.NEXT_PUBLIC_SITE_LOCALE);

const ViewCounter = ({ slug }: { slug: string }) => {
  const [views, setViews] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Increment views on client mount (outside of render phase)
    incrementViews(slug)
      .then((hits) => {
        setViews(hits);
      })
      .catch((err) => {
        console.error("[view-counter] error:", err);
        setError(true);
      });
  }, [slug]);

  const label = error
    ? "Error getting views! :("
    : views === null
      ? undefined
      : `${numberFormatter.format(views)} ${views === 1 ? "view" : "views"}`;

  // the eye shows from the first frame, so only the number is ever missing
  return (
    <span
      className="inline-flex items-baseline gap-1"
      title={label}
      aria-busy={views === null && !error ? true : undefined}
    >
      <IconEye stroke={1.5} className="size-3.5 shrink-0 self-center" aria-hidden="true" />
      {error ? (
        <>
          ?<span className="sr-only"> views</span>
        </>
      ) : views === null ? (
        <>
          <SkeletonText chars={3} />
          <span className="sr-only">Loading views</span>
        </>
      ) : (
        <>
          {numberFormatter.format(views)}
          <span className="sr-only"> {views === 1 ? "view" : "views"}</span>
        </>
      )}
    </span>
  );
};

export { ViewCounter };
