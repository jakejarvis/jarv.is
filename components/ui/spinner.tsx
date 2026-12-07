import { cn } from "@/lib/utils";

// Adapted from Jarvis UI's spinner (https://ui.jarv.is), itself from Cloudflare's Kumo (MIT): an arc that grows and
// shrinks as it turns, over a faint ring. It's hidden from screen readers unless it's labelled, since the control
// it sits in (such as a button saying "Posting…") usually says what's happening already
const Spinner = ({ className, ...rest }: Omit<React.ComponentProps<"svg">, "children">) => {
  const labelled = rest["aria-label"] != null || rest["aria-labelledby"] != null;

  return (
    <svg
      data-slot="spinner"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an svg can't be an <output>
      role={labelled ? "status" : undefined}
      aria-hidden={labelled ? undefined : true}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className={cn(
        "size-4 shrink-0 origin-center animate-spin text-muted-foreground [animation-duration:2s] in-[button]:text-current motion-reduce:animate-pulse",
        className,
      )}
      {...rest}
    >
      <circle cx="12" cy="12" r="9.5" opacity="0.1" />
      <circle
        cx="12"
        cy="12"
        r="9.5"
        strokeDasharray="42 150"
        strokeDashoffset="-16"
        className="animate-spinner-dash motion-reduce:animate-none"
      />
    </svg>
  );
};

export { Spinner };
