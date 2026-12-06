import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import type { Crumb } from "@/components/layout/breadcrumb";
import { cn } from "@/lib/utils";

const PageTitle = ({
  canonical,
  parent,
  className,
  children,
  ...rest
}: React.ComponentProps<"h1"> & {
  canonical: string;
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
      <Link href={canonical} className="text-foreground no-underline">
        {children}
      </Link>
    </h1>
  </>
);

export { PageTitle };
