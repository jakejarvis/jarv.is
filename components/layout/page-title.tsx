import type { Route } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import type { Crumb } from "@/components/layout/breadcrumb";
import { cn } from "@/lib/utils";

const PageTitle = ({
  href,
  parent,
  className,
  children,
  ...rest
}: React.ComponentProps<"h1"> & {
  /** Links the title elsewhere, such as the site a page is about */
  href?: Route;
  parent?: Crumb;
}) => (
  <>
    <Breadcrumb parent={parent} />
    <h1
      className={cn(
        "not-prose mt-0 mb-section text-left text-lg font-medium text-balance",
        className,
      )}
      {...rest}
    >
      {href ? (
        <Link href={href} className="text-foreground no-underline">
          {children}
        </Link>
      ) : (
        children
      )}
    </h1>
  </>
);

export { PageTitle };
