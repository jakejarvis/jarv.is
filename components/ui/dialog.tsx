"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { IconX } from "@tabler/icons-react";
import { createContext, useContext } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

// adapted from Jarvis UI's dialog (https://ui.jarv.is), trimmed to what the site uses

const DialogModalContext = createContext<DialogPrimitive.Root.Props["modal"]>(true);

const Dialog = <Payload,>({ modal = true, ...rest }: DialogPrimitive.Root.Props<Payload>) => {
  return (
    <DialogModalContext.Provider value={modal}>
      <DialogPrimitive.Root data-slot="dialog" modal={modal} {...rest} />
    </DialogModalContext.Provider>
  );
};

const DialogTrigger = <Payload,>({ ...rest }: DialogPrimitive.Trigger.Props<Payload>) => {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...rest} />;
};

const DialogClose = ({ ...rest }: DialogPrimitive.Close.Props) => {
  return <DialogPrimitive.Close data-slot="dialog-close" {...rest} />;
};

const DialogOverlay = ({ className, ...rest }: DialogPrimitive.Backdrop.Props) => {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 min-h-dvh bg-scrim transition-opacity duration-160 ease-out data-ending-style:opacity-0 data-ending-style:duration-120 data-ending-style:ease-in data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute",
        className,
      )}
      {...rest}
    />
  );
};

const DialogContent = ({
  className,
  children,
  container,
  keepMounted,
  showCloseButton = true,
  closeLabel = "Close",
  ...rest
}: DialogPrimitive.Popup.Props &
  Pick<DialogPrimitive.Portal.Props, "container" | "keepMounted"> & {
    /** Whether to show an icon button in the top right corner that closes the dialog. */
    showCloseButton?: boolean;
    /** Labels the corner close button for screen readers. */
    closeLabel?: string;
  }) => {
  const modal = useContext(DialogModalContext);

  return (
    <DialogPrimitive.Portal
      data-slot="dialog-portal"
      container={container}
      keepMounted={keepMounted}
      className="*:z-50"
    >
      {modal === true && <DialogOverlay />}
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "group/dialog-content fixed top-1/2 left-1/2 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[480px] -translate-1/2 flex-col gap-4 overflow-y-auto overscroll-contain rounded-md bg-popover p-4 text-sm font-normal text-popover-foreground antialiased shadow-overlay transition-[opacity,scale,translate,filter] duration-160 ease-out outline-none [--muted-foreground:var(--popover-muted-foreground)] data-ending-style:opacity-0 data-ending-style:duration-120 data-ending-style:ease-in data-nested-dialog-open:translate-y-[calc(-50%-1rem*var(--nested-dialogs))] data-nested-dialog-open:scale-[calc(1-0.04*var(--nested-dialogs))] data-nested-dialog-open:brightness-90 data-starting-style:opacity-0 motion-safe:data-ending-style:scale-99 motion-safe:data-starting-style:scale-98 motion-reduce:transition-[opacity,filter] dark:data-nested-dialog-open:brightness-75 forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-solid",
          className,
        )}
        {...rest}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                // sits in the corner, out of the flow, so the header's text runs beside it
                className="sticky -top-0.5 z-10 order-first -me-0.5 -mt-0.5 -mb-8.5 self-end text-muted-foreground hover:text-foreground"
              />
            }
          >
            <IconX className="size-4" aria-hidden="true" />
            <span className="sr-only">{closeLabel}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
};

const DialogHeader = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1 group-has-[>[data-slot=dialog-close]]/dialog-content:pe-6",
        className,
      )}
      {...rest}
    />
  );
};

// scrolls on its own, under fades, when the dialog's content is taller than the screen
const DialogBody = ({ className, ...rest }: React.ComponentProps<"div">) => {
  return (
    <ScrollArea data-slot="dialog-body" className="-mx-4 min-h-0 flex-1">
      <div className={cn("flex flex-col gap-4 px-4", className)} {...rest} />
    </ScrollArea>
  );
};

const DialogFooter = ({
  className,
  showCloseButton = false,
  closeLabel = "Close",
  children,
  ...rest
}: React.ComponentProps<"div"> & {
  /** Whether to end the footer with a Close button that closes the dialog. */
  showCloseButton?: boolean;
  /** The text of the footer's Close button. */
  closeLabel?: string;
}) => {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-wrap items-center justify-end gap-1.5 pt-2", className)}
      {...rest}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close data-slot="dialog-close" render={<Button variant="secondary" />}>
          {closeLabel}
        </DialogPrimitive.Close>
      )}
    </div>
  );
};

const DialogTitle = ({ className, ...rest }: DialogPrimitive.Title.Props) => {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("min-w-0 text-md font-medium text-foreground", className)}
      {...rest}
    />
  );
};

const DialogDescription = ({ className, ...rest }: DialogPrimitive.Description.Props) => {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-muted-foreground [&_a]:rounded-xs [&_a]:link-subtle [&_a]:hover:text-foreground",
        className,
      )}
      {...rest}
    />
  );
};

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
