"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";

import { cn } from "@/lib/utils";

// Adapted from Jarvis UI's popover (https://ui.jarv.is)

const Popover = <Payload,>({ ...props }: PopoverPrimitive.Root.Props<Payload>) => {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
};

const PopoverTrigger = <Payload,>({ ...props }: PopoverPrimitive.Trigger.Props<Payload>) => {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
};

const PopoverClose = ({ ...props }: PopoverPrimitive.Close.Props) => {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
};

const PopoverContent = ({
  className,
  container,
  keepMounted,
  anchor,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  collisionBoundary,
  collisionPadding,
  collisionAvoidance,
  sticky,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Portal.Props, "container" | "keepMounted"> &
  Pick<
    PopoverPrimitive.Positioner.Props,
    | "anchor"
    | "side"
    | "sideOffset"
    | "align"
    | "alignOffset"
    | "collisionBoundary"
    | "collisionPadding"
    | "collisionAvoidance"
    | "sticky"
  >) => {
  return (
    <PopoverPrimitive.Portal
      data-slot="popover-portal"
      container={container}
      keepMounted={keepMounted}
    >
      <PopoverPrimitive.Positioner
        anchor={anchor}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionBoundary={collisionBoundary}
        collisionPadding={collisionPadding}
        collisionAvoidance={collisionAvoidance}
        sticky={sticky}
        className="isolate z-50 max-w-(--available-width)"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "z-50 flex max-h-(--available-height) w-72 max-w-full origin-(--transform-origin) flex-col gap-3 overflow-y-auto overscroll-contain rounded-md bg-popover p-3 text-sm font-normal text-popover-foreground antialiased shadow-floating transition-[opacity,scale] duration-[120ms,200ms] ease-[var(--ease-out),var(--ease-out-quint)] outline-none [--muted-foreground:var(--popover-muted-foreground)] data-ending-style:opacity-0 data-ending-style:duration-80 data-ending-style:ease-in data-instant:transition-none data-starting-style:opacity-0 motion-safe:data-ending-style:scale-96 motion-safe:data-starting-style:scale-96 motion-reduce:transition-opacity forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
};

const PopoverHeader = ({ className, ...props }: React.ComponentProps<"div">) => {
  return (
    <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
  );
};

const PopoverTitle = ({ className, ...props }: PopoverPrimitive.Title.Props) => {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-sm font-medium text-foreground", className)}
      {...props}
    />
  );
};

const PopoverDescription = ({ className, ...props }: PopoverPrimitive.Description.Props) => {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
};

export {
  Popover,
  PopoverTrigger,
  PopoverClose,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
};
