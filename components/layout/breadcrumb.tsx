import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import avatarImg from "@/app/avatar.jpg";
import siteConfig from "@/lib/config/site";
import { cn } from "@/lib/utils";

type Crumb = {
  name: string;
  href: Route;
};

/**
 * A quiet running head above a page's h1. By default it's the avatar and site name linking home; pass a `parent`
 * to turn it into a link back up to that page instead (e.g. "← Notes" on a note).
 */
const Breadcrumb = ({
  parent,
  className,
  ...rest
}: React.ComponentProps<"nav"> & {
  parent?: Crumb;
}) => {
  const linkClassName =
    "text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:text-foreground";

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        // Its own 20px line box (no inherited strut), kept 12px off the title. On sm+ it's pulled up into the
        // top padding so the h1 lands where the home page's does, centered on its 32px avatar (3.4px below the top)
        "not-prose mb-3 flex text-sm leading-5 sm:-mt-[1.7875rem]",
        className,
      )}
      {...rest}
    >
      {parent ? (
        <Link
          href={parent.href}
          className={cn("group inline-flex items-center gap-1.5", linkClassName)}
        >
          <span
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-x-0.5"
          >
            ←
          </span>
          {parent.name}
        </Link>
      ) : (
        <Link href="/" className={cn("inline-flex items-center gap-1.5", linkClassName)}>
          <Image
            src={avatarImg}
            alt=""
            width={32}
            height={32}
            quality={75}
            loading="eager"
            className="size-4 shrink-0 rounded-full outline-1 -outline-offset-1 outline-foreground/10"
          />
          {siteConfig.name}
        </Link>
      )}
    </nav>
  );
};

export { Breadcrumb };
export type { Crumb };
