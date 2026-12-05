import Link from "next/link";

import { cn } from "@/lib/utils";

const PageTitle = ({
  canonical,
  className,
  children,
  ...rest
}: React.ComponentProps<"h1"> & {
  canonical: string;
}) => (
  <h1
    className={cn("not-prose mt-0 mb-8 text-left text-title font-medium text-balance", className)}
    {...rest}
  >
    <Link href={canonical} className="text-foreground no-underline">
      {children}
    </Link>
  </h1>
);

export { PageTitle };
