import { cn } from "@/lib/utils";

// styling adapted from Jarvis UI's textarea (https://ui.jarv.is): an input-height shadow instead of a border, a hover
// tint, and a 1px outline on focus in place of the shadow
const Textarea = ({ className, ...rest }: React.ComponentProps<"textarea">) => {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full min-w-0 rounded-md border-0 bg-card px-2.5 py-2.5 text-sm leading-[1.35] font-normal text-foreground shadow-input outline-1 -outline-offset-1 outline-transparent transition-[background,outline-color,box-shadow] duration-85 ease-out placeholder:text-muted-foreground placeholder:select-none",
        "hover:not-focus:not-disabled:not-aria-invalid:not-[[readonly]]:bg-[image:linear-gradient(var(--hover),var(--hover))]",
        "focus:not-aria-invalid:shadow-none focus:not-aria-invalid:outline-foreground",
        "disabled:cursor-not-allowed disabled:caret-transparent disabled:opacity-50",
        "aria-invalid:text-destructive aria-invalid:caret-destructive aria-invalid:shadow-none aria-invalid:outline-destructive aria-invalid:placeholder:text-destructive aria-invalid:focus:outline-2 aria-invalid:focus:-outline-offset-2",
        // 16px on touch screens, so iOS doesn't zoom in when it's focused
        "forced-colors:outline-[CanvasText] forced-colors:focus:not-aria-invalid:outline-[Highlight] any-pointer-coarse:text-base [&[readonly]:enabled]:cursor-default",
        className,
      )}
      {...rest}
    />
  );
};

export { Textarea };
