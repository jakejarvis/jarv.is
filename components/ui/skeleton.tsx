import { cn } from "@/lib/utils";

// Adapted from Jarvis UI's skeleton (https://ui.jarv.is): a shine sweeps across in place of a pulse, and it fades in
// after a short delay, so content that arrives quickly replaces it before it ever shows
const skeletonClassName =
  "relative animate-skeleton-in overflow-hidden bg-skeleton after:pointer-events-none after:absolute after:inset-y-0 after:-left-[70vw] after:w-[40vw] after:animate-skeleton after:bg-linear-[100deg,transparent,var(--skeleton-shine),transparent] after:content-[''] motion-reduce:after:hidden";

const Skeleton = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(skeletonClassName, "rounded-sm", className)}
      {...rest}
    />
  );
};

/**
 * Stands in for a few characters inside a line of text, such as a count. It's a capital letter tall and sits on the
 * baseline, so it reads as a word that hasn't arrived yet; `chars` sets its width in `ch`, which matches digits set
 * with `tabular-nums` exactly.
 *
 * The plain outer span gives it a line box, as real text would have. Without it, as a flex item (e.g. beside an icon in
 * an `inline-flex items-baseline` row) the empty bar would be blockified and have no line of its own: the row would
 * shrink to the icon's height, take its baseline from the bar's bottom edge, and the icon would jump a couple of
 * pixels when the text replaced it.
 */
const SkeletonText = ({
  chars,
  className,
  style,
  ...rest
}: React.ComponentProps<"span"> & { chars: number }) => {
  return (
    <span aria-hidden="true">
      <span
        data-slot="skeleton-text"
        className={cn(
          skeletonClassName,
          "inline-block h-[1cap] rounded-xs align-baseline",
          className,
        )}
        style={{ width: `${chars}ch`, ...style }}
        {...rest}
      />
    </span>
  );
};

export { Skeleton, SkeletonText };
