import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import type { Crumb } from "@/components/layout/breadcrumb";
import { cn } from "@/lib/utils";

const PageTitle = ({
  canonical,
  parents,
  className,
  children,
  ...rest
}: React.ComponentProps<"h1"> & {
  canonical: string;
  parents?: Crumb[];
}) => (
  <>
    <Breadcrumb parents={parents} />
    <h1
      className={cn("not-prose mt-0 mb-8 text-left text-title font-medium text-balance", className)}
      {...rest}
    >
      <Link href={canonical} className="text-foreground no-underline">
        {children}
      </Link>
    </h1>
  </>
);

export { PageTitle };
