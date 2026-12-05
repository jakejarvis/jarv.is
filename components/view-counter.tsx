"use client";

import { useEffect, useState } from "react";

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

  if (error) {
    return <span title="Error getting views! :(">? views</span>;
  }

  // reserve roughly the final width while loading so the meta line doesn't jump
  if (views === null) {
    return (
      <span className="text-muted-foreground/0" aria-hidden="true">
        0,000 views
      </span>
    );
  }

  return (
    <span>
      {numberFormatter.format(views)} {views === 1 ? "view" : "views"}
    </span>
  );
};

export { ViewCounter };
