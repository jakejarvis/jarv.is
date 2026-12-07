"use client";

import Link from "next/link";
import type { LinkProps } from "next/link";
import { useState } from "react";

/**
 * A `Link` that prefetches only the shared App Shell until the user shows intent (hover, focus or touch), then
 * upgrades to a full per-link prefetch so the destination's URL-specific content is ready by the click. Cheaper than
 * `prefetch={true}` on long lists, where every visible link would fetch its full content up front.
 */
const IntentLink = <T extends string>({
  onMouseEnter,
  onFocus,
  onTouchStart,
  ...rest
}: Omit<LinkProps<T>, "prefetch">) => {
  const [active, setActive] = useState(false);

  return (
    <Link
      prefetch={active ? true : "auto"}
      onMouseEnter={(event) => {
        setActive(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        setActive(true);
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        setActive(true);
        onTouchStart?.(event);
      }}
      {...rest}
    />
  );
};

export { IntentLink };
