import { cn } from "@/lib/utils";

// adapted from Jarvis UI's skeleton (https://ui.jarv.is): a shine sweeps across in place of a pulse, and it fades in
// after a short delay, so content that arrives quickly replaces it before it ever shows
const Skeleton = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "relative animate-skeleton-in overflow-hidden rounded-sm bg-skeleton after:pointer-events-none after:absolute after:inset-y-0 after:-left-[70vw] after:w-[40vw] after:animate-skeleton after:bg-linear-[100deg,transparent,var(--skeleton-shine),transparent] after:content-[''] motion-reduce:after:hidden",
        className,
      )}
      {...rest}
    />
  );
};

export { Skeleton };
