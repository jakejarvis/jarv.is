"use client";

import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { createContext, useContext, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// adapted from Jarvis UI's alert dialog (https://ui.jarv.is), trimmed to what the site uses. an action that returns a
// promise keeps its button pending, and the dialog open, until the promise settles

// the portal, so the root can tell whether an action inside it is still running
const AlertDialogPortalContext = createContext<React.RefObject<HTMLDivElement | null> | null>(null);

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === "object" &&
  value !== null &&
  "then" in value &&
  typeof value.then === "function";

const AlertDialog = <Payload,>({
  onOpenChange,
  ...rest
}: AlertDialogPrimitive.Root.Props<Payload>) => {
  const portalRef = useRef<HTMLDivElement | null>(null);

  return (
    <AlertDialogPortalContext.Provider value={portalRef}>
      <AlertDialogPrimitive.Root
        data-slot="alert-dialog"
        {...rest}
        onOpenChange={(open, eventDetails) => {
          // Escape, a click outside and Cancel wait for a pending action to finish
          if (
            !open &&
            eventDetails.reason !== "imperative-action" &&
            portalRef.current?.querySelector("[data-pending]")
          ) {
            eventDetails.cancel();
            return;
          }
          onOpenChange?.(open, eventDetails);
        }}
      />
    </AlertDialogPortalContext.Provider>
  );
};

const AlertDialogTrigger = <Payload,>({ ...rest }: AlertDialogPrimitive.Trigger.Props<Payload>) => {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...rest} />;
};

const AlertDialogOverlay = ({ className, ...rest }: AlertDialogPrimitive.Backdrop.Props) => {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 min-h-dvh bg-scrim transition-opacity duration-160 ease-out data-ending-style:opacity-0 data-ending-style:duration-120 data-ending-style:ease-in data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute",
        className,
      )}
      {...rest}
    />
  );
};

const AlertDialogContent = ({
  className,
  container,
  keepMounted,
  ...rest
}: AlertDialogPrimitive.Popup.Props &
  Pick<AlertDialogPrimitive.Portal.Props, "container" | "keepMounted">) => {
  return (
    <AlertDialogPrimitive.Portal
      ref={useContext(AlertDialogPortalContext) ?? undefined}
      data-slot="alert-dialog-portal"
      container={container}
      keepMounted={keepMounted}
      className="*:z-50"
    >
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[456px] -translate-1/2 flex-col gap-4 overflow-y-auto overscroll-contain rounded-md bg-popover p-4 text-sm font-normal text-popover-foreground antialiased shadow-overlay transition-[opacity,scale,translate,filter] duration-160 ease-out outline-none [--muted-foreground:var(--popover-muted-foreground)] data-ending-style:opacity-0 data-ending-style:duration-120 data-ending-style:ease-in data-nested-dialog-open:translate-y-[calc(-50%-1rem*var(--nested-dialogs))] data-nested-dialog-open:scale-[calc(1-0.04*var(--nested-dialogs))] data-nested-dialog-open:brightness-90 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-99 motion-safe:data-starting-style:scale-98 motion-reduce:transition-[opacity,filter] dark:data-nested-dialog-open:brightness-75 forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid",
          className,
        )}
        {...rest}
      />
    </AlertDialogPrimitive.Portal>
  );
};

const AlertDialogHeader = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-1", className)}
      {...rest}
    />
  );
};

const AlertDialogFooter = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn("flex flex-wrap items-center justify-end gap-1.5 pt-2", className)}
      {...rest}
    />
  );
};

const AlertDialogTitle = ({ className, ...rest }: AlertDialogPrimitive.Title.Props) => {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("min-w-0 text-md font-medium text-foreground", className)}
      {...rest}
    />
  );
};

const AlertDialogDescription = ({ className, ...rest }: AlertDialogPrimitive.Description.Props) => {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "text-muted-foreground [&_a]:rounded-xs [&_a]:link-subtle [&_a]:hover:text-foreground",
        className,
      )}
      {...rest}
    />
  );
};

const AlertDialogAction = ({
  onClick,
  disabled,
  focusableWhenDisabled,
  ...rest
}: Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  /**
   * Called when the button is pressed. Return a promise to keep the button pending (disabled but still focused, with
   * `data-pending` and `aria-busy`) and the dialog open until it settles.
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown;
}) => {
  const [pending, setPending] = useState(false);

  return (
    <Button
      data-slot="alert-dialog-action"
      disabled={disabled || pending}
      focusableWhenDisabled={focusableWhenDisabled || pending}
      data-pending={pending ? "" : undefined}
      aria-busy={pending || undefined}
      onClick={(event) => {
        if (pending) return;
        const result = onClick?.(event);
        if (isThenable(result)) {
          setPending(true);
          const done = () => setPending(false);
          Promise.resolve(result).then(done, done);
        }
      }}
      {...rest}
    />
  );
};

const AlertDialogCancel = ({
  variant = "secondary",
  size,
  ...rest
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) => {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant={variant} size={size} />}
      {...rest}
    />
  );
};

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
