import { cn } from "@/lib/utils";

// adapted from Jarvis UI's empty state (https://ui.jarv.is): a centered icon, title and description for a list with
// nothing in it yet, trimmed to the parts the site uses

const Empty = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-col items-center justify-center gap-2 p-4 text-center text-sm text-balance",
        className,
      )}
      {...rest}
    />
  );
};

const EmptyHeader = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center", className)}
      {...rest}
    />
  );
};

// the icon sits on a small tinted tile with a hairline edge
const EmptyMedia = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="empty-media"
      aria-hidden="true"
      className={cn(
        "relative mb-3 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-foreground/7 text-muted-foreground after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_0.5px_var(--border-muted)] after:content-[''] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...rest}
    />
  );
};

const EmptyTitle = ({ className, ...rest }: React.ComponentProps<"p">) => {
  return (
    <p
      data-slot="empty-title"
      className={cn("font-medium wrap-break-word text-foreground", className)}
      {...rest}
    />
  );
};

const EmptyDescription = ({ className, ...rest }: React.ComponentProps<"p">) => {
  return (
    <p
      data-slot="empty-description"
      className={cn("mt-1 max-w-64 wrap-break-word text-muted-foreground", className)}
      {...rest}
    />
  );
};

// actions, such as a button, below the description
const EmptyContent = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="empty-content"
      className={cn("mt-3 flex w-full max-w-sm min-w-0 flex-col items-center gap-2", className)}
      {...rest}
    />
  );
};

export { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent };
