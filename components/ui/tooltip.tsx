"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { createContext, useContext, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const TooltipProvider = ({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) => {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
};

// Lets a trigger nested inside its Tooltip open and close it by hand (see openOnTap below)
const TooltipHandleContext = createContext<TooltipPrimitive.Handle<unknown> | null>(null);

type TooltipProps<Payload = unknown> = TooltipPrimitive.Root.Props<Payload>;

const Tooltip = <Payload,>({ handle, ...props }: TooltipProps<Payload>) => {
  const [ownHandle] = useState(() => TooltipPrimitive.createHandle<Payload>());
  const tooltip = handle ?? ownHandle;

  return (
    <TooltipHandleContext.Provider value={tooltip}>
      <TooltipPrimitive.Root data-slot="tooltip" handle={tooltip} {...props} />
    </TooltipHandleContext.Provider>
  );
};

type TooltipTriggerProps<Payload = unknown> = TooltipPrimitive.Trigger.Props<Payload> & {
  /**
   * Opens the tooltip when the trigger is tapped on a touch screen, where hovering can't open
   * it. A second tap or a tap elsewhere closes it. Defaults to `true` on disabled triggers, since
   * tapping them does nothing else. Leave it off a trigger whose tap does something: iOS Safari
   * withholds the click of a tap that reveals content, so that tap would only open the tooltip.
   * Open the tooltip from the click handler instead (see CopyButton).
   */
  openOnTap?: boolean;
};

const TooltipTrigger = <Payload,>({
  openOnTap,
  handle,
  onPointerDownCapture,
  onPointerUp,
  onPointerCancel,
  onClick,
  ...props
}: TooltipTriggerProps<Payload>) => {
  const contextHandle = useContext(TooltipHandleContext);
  const tooltip = handle ?? contextHandle;
  const tap = useRef<{ wasOpen: boolean } | null>(null);
  const handledTap = useRef(false);

  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      handle={handle}
      onPointerDownCapture={(event) => {
        onPointerDownCapture?.(event);
        handledTap.current = false;
        tap.current =
          event.pointerType === "touch"
            ? { wasOpen: event.currentTarget.hasAttribute("data-popup-open") }
            : null;
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        const trigger = event.currentTarget;
        const wasOpen = tap.current?.wasOpen;
        tap.current = null;
        if (
          wasOpen === undefined ||
          !tooltip ||
          trigger.hasAttribute("data-trigger-disabled") ||
          !(openOnTap ?? trigger.matches(":disabled, [aria-disabled='true'], [data-disabled]"))
        ) {
          return;
        }
        if (wasOpen) {
          tooltip.close();
        } else {
          tooltip.open(trigger.id);
          handledTap.current = true;
        }
      }}
      // A drag that turns into a scroll (e.g. across a sideways-scrolling calendar) isn't a tap
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        tap.current = null;
      }}
      // The click that follows a tap would otherwise close the tooltip it just opened
      onClick={(event) => {
        onClick?.(event);
        if (handledTap.current) {
          handledTap.current = false;
          event.preventBaseUIHandler();
        }
      }}
      {...props}
    />
  );
};

const TooltipContent = ({
  className,
  container,
  keepMounted,
  anchor,
  positionMethod,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionBoundary,
  collisionPadding,
  collisionAvoidance,
  sticky,
  arrowPadding,
  disableAnchorTracking,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Portal.Props, "container" | "keepMounted"> &
  Pick<
    TooltipPrimitive.Positioner.Props,
    | "anchor"
    | "positionMethod"
    | "side"
    | "sideOffset"
    | "align"
    | "alignOffset"
    | "collisionBoundary"
    | "collisionPadding"
    | "collisionAvoidance"
    | "sticky"
    | "arrowPadding"
    | "disableAnchorTracking"
  >) => {
  return (
    <TooltipPrimitive.Portal
      data-slot="tooltip-portal"
      container={container}
      keepMounted={keepMounted}
    >
      <TooltipPrimitive.Positioner
        anchor={anchor}
        positionMethod={positionMethod}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionBoundary={collisionBoundary}
        collisionPadding={collisionPadding}
        collisionAvoidance={collisionAvoidance}
        sticky={sticky}
        arrowPadding={arrowPadding}
        disableAnchorTracking={disableAnchorTracking}
        // A tooltip shared by several triggers glides from one to the next when its content is in a TooltipViewport
        className="isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-none duration-200 ease-out-quint data-anchor-hidden:invisible motion-safe:not-data-instant:has-data-[slot=tooltip-viewport]:transition-[top,left,right,bottom]"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex h-(--popup-height,auto) w-(--popup-width,auto) max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-sm bg-popover px-1.5 py-[3px] text-2xs leading-4 font-medium text-popover-foreground tabular-nums antialiased shadow-floating transition-[opacity,width,scale,height] duration-[120ms,200ms] ease-[var(--ease-out),var(--ease-out-quint)] [--muted-foreground:var(--popover-muted-foreground)] has-data-[slot=tooltip-viewport]:p-0 data-ending-style:opacity-0 data-ending-style:duration-80 data-ending-style:ease-in data-instant:transition-none data-starting-style:opacity-0 motion-safe:data-ending-style:scale-96 motion-safe:data-starting-style:scale-96 motion-reduce:transition-opacity forced-colors:outline-1 forced-colors:-outline-offset-1",
            className,
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
};

// Cross-fades (and slides, in the direction of travel) a shared tooltip's content as it moves between triggers
const TooltipViewport = ({ className, ...props }: TooltipPrimitive.Viewport.Props) => {
  return (
    <TooltipPrimitive.Viewport
      data-slot="tooltip-viewport"
      className={cn(
        "relative size-full overflow-clip *:flex *:items-center *:gap-1.5 *:px-1.5 *:py-[3px] *:transition-[opacity,translate] *:duration-[100ms,200ms] *:ease-[linear,var(--ease-out-quint)] *:data-ending-style:opacity-0 data-instant:*:transition-none *:data-starting-style:opacity-0 data-transitioning:*:w-(--popup-width) motion-safe:data-[activation-direction~=left]:*:data-ending-style:translate-x-2 motion-safe:data-[activation-direction~=left]:*:data-starting-style:-translate-x-2 motion-safe:data-[activation-direction~=right]:*:data-ending-style:-translate-x-2 motion-safe:data-[activation-direction~=right]:*:data-starting-style:translate-x-2 motion-reduce:*:transition-opacity",
        className,
      )}
      {...props}
    />
  );
};

const createTooltipHandle = TooltipPrimitive.createHandle;

type TooltipHandle<Payload = unknown> = TooltipPrimitive.Handle<Payload>;

type TooltipActions = TooltipPrimitive.Root.Actions;

export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipViewport,
  createTooltipHandle,
  type TooltipProps,
  type TooltipTriggerProps,
  type TooltipHandle,
  type TooltipActions,
};
