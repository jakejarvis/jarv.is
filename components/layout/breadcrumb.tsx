import Link from "next/link";

import siteConfig from "@/lib/config/site";
import { cn } from "@/lib/utils";

type Crumb = {
  name: string;
  href: string;
};

/**
 * a quiet running head above a page's h1: the site name plus any ancestor pages. the current page is
 * left out on purpose, since its title sits directly below.
 */
const Breadcrumb = ({
  parents,
  className,
  ...rest
}: React.ComponentProps<"nav"> & {
  parents?: Crumb[];
}) => {
  const crumbs: Crumb[] = [{ name: siteConfig.name, href: "/" }, ...(parents ?? [])];

  return (
    <nav aria-label="Breadcrumb" className={cn("not-prose mb-2", className)} {...rest}>
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        {crumbs.map((crumb, i) => (
          <li key={crumb.href} className="flex items-center gap-x-2">
            {i > 0 && (
              <span aria-hidden="true" className="text-muted-foreground/50">
                /
              </span>
            )}
            <Link
              href={crumb.href}
              className="transition-colors duration-150 hover:text-foreground focus-visible:text-foreground"
            >
              {crumb.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export { Breadcrumb };
export type { Crumb };
