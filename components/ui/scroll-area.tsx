"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";

import { cn } from "@/lib/utils";

// adapted from Jarvis UI's scroll area (https://ui.jarv.is), trimmed to the edge fade and the overlay scrollbars

const ScrollArea = ({
  className,
  children,
  scrollFade = true,
  label,
  viewportProps,
  ...rest
}: ScrollAreaPrimitive.Root.Props & {
  /**
   * Fades the content out at any edge it can scroll past, growing with how far it can scroll, and keeps focused
   * content clear of the fade. Set `--scroll-fade-size` on the root to change its size (1.5rem by default).
   */
  scrollFade?: boolean;
  /** Names the viewport as a region while it can scroll, when screen readers can focus it to scroll by keyboard. */
  label?: string;
  /** Props for the viewport, the element that scrolls. Pass `tabIndex: -1` to keep it out of the tab order when the content handles the keyboard itself, as a grid does. */
  viewportProps?: Omit<ScrollAreaPrimitive.Viewport.Props, "children">;
}) => {
  const { className: viewportClassName, ...viewportRest } = viewportProps ?? {};

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn(
        "group/scroll-area relative flex min-h-0 min-w-0 flex-col overflow-hidden has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-2 has-[>[data-slot=scroll-area-viewport]:focus-visible]:-outline-offset-2 has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-foreground",
        className,
      )}
      {...rest}
    >
      <ScrollAreaPrimitive.Viewport
        render={
          label
            ? (props, { hasOverflowX, hasOverflowY }) => (
                <div
                  {...props}
                  {...(hasOverflowX || hasOverflowY ? { role: "region", "aria-label": label } : {})}
                />
              )
            : undefined
        }
        {...viewportRest}
        data-slot="scroll-area-viewport"
        className={(state) =>
          cn(
            "size-full min-h-0 flex-1 [scrollbar-width:none] rounded-[inherit] outline-none data-has-overflow-x:overscroll-x-none data-has-overflow-y:overscroll-y-none [&::-webkit-scrollbar]:hidden",
            // each edge's mask grows from nothing to the fade size as that edge gains room to scroll
            scrollFade &&
              "scroll-p-[var(--scroll-fade-size,1.5rem)] mask-t-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-y-start,0px)))] mask-r-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-x-end,0px)))] mask-b-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-y-end,0px)))] mask-l-from-[calc(100%-min(var(--scroll-fade-size,1.5rem),var(--scroll-area-overflow-x-start,0px)))]",
            typeof viewportClassName === "function" ? viewportClassName(state) : viewportClassName,
          )
        }
      >
        <ScrollAreaPrimitive.Content
          data-slot="scroll-area-content"
          className="min-w-0! rounded-[inherit]"
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaScrollbar orientation="vertical" />
      <ScrollAreaScrollbar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  );
};

// overlays the content and shows only while hovering or scrolling, so it takes no room and doesn't sit over idle content
const ScrollAreaScrollbar = ({
  className,
  orientation = "vertical",
  ...rest
}: ScrollAreaPrimitive.Scrollbar.Props) => {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "pointer-events-none z-10 flex touch-none opacity-0 transition-opacity duration-200 ease-out select-none data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-horizontal:h-[var(--scrollbar-size,0.75rem)] data-horizontal:flex-col data-vertical:w-[var(--scrollbar-size,0.75rem)]",
        className,
      )}
      {...rest}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative cursor-default after:absolute after:rounded-full after:bg-(--scrollbar) after:transition-colors after:duration-85 after:ease-out after:content-[''] hover:after:bg-muted-foreground active:after:bg-muted-foreground forced-colors:after:bg-[CanvasText] data-horizontal:h-full data-horizontal:after:inset-x-0 data-horizontal:after:top-1/2 data-horizontal:after:h-1 data-horizontal:after:-translate-y-1/2 data-vertical:w-full data-vertical:after:inset-y-0 data-vertical:after:left-1/2 data-vertical:after:w-1 data-vertical:after:-translate-x-1/2"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
};

export { ScrollArea, ScrollAreaScrollbar };
