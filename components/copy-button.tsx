"use client";

import { IconCheck, IconCopy, IconX } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  createTooltipHandle,
} from "@/components/ui/tooltip";
import { trackAnalyticsEvent } from "@/lib/analytics";
import type { AnalyticsEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

// Adapted from Jarvis UI's copy button (https://ui.jarv.is): the icon swaps to a check (or an x) and the tooltip says
// what happened, in place of a toast

type CopyStatus = "idle" | "copied" | "failed";

const iconClassName =
  "transition-[opacity,scale,filter] duration-200 ease-out-quint motion-reduce:transition-opacity";

const CopyButton = ({
  value,
  resetAfter = 2000,
  variant = "secondary",
  size = "icon-sm",
  "aria-label": ariaLabel = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Couldn’t copy. Select the text to copy it.",
  analyticsEvent,
  className,
  onPointerDown,
  ...rest
}: Omit<React.ComponentProps<typeof Button>, "value" | "onClick" | "children"> & {
  /** The text to copy. */
  value: string;
  /** How long the copied or failed state lasts, in milliseconds. */
  resetAfter?: number;
  /** The button's accessible name, also shown in its tooltip until it's pressed. */
  "aria-label"?: string;
  copiedLabel?: string;
  failedLabel?: string;
  /** A custom event to send each time a copy succeeds. */
  analyticsEvent?: AnalyticsEvent;
}) => {
  const [status, setStatus] = useState<CopyStatus>("idle");
  // Flips on every copy, so a repeat of the same message is still announced
  const [repeat, setRepeat] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [tooltip] = useState(() => createTooltipHandle());
  // Touch can't hover the tooltip open, so a tap opens it once the copy is done to say how it went
  const tapped = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const trigger = event.currentTarget;
    const fromTap = tapped.current;
    tapped.current = false;
    let copied = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      console.error("[copy-button] failed to copy:", error);
      copied = false;
    }
    if (copied && analyticsEvent) trackAnalyticsEvent(analyticsEvent);
    setStatus(copied ? "copied" : "failed");
    setRepeat((previous) => !previous);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), resetAfter);
    if (fromTap) tooltip.open(trigger.id);
  };

  const message = status === "copied" ? copiedLabel : status === "failed" ? failedLabel : "";

  return (
    <>
      <Tooltip handle={tooltip}>
        <TooltipTrigger
          closeOnClick={false}
          render={
            <Button
              data-slot="copy-button"
              data-status={status}
              variant={variant}
              size={size}
              aria-label={ariaLabel}
              className={cn(
                "inline-grid place-items-center *:col-start-1 *:row-start-1",
                className,
              )}
              onPointerDown={(event) => {
                onPointerDown?.(event);
                tapped.current = event.pointerType === "touch";
              }}
              onClick={copy}
              {...rest}
            />
          }
        >
          <IconCopy
            aria-hidden="true"
            className={cn(
              iconClassName,
              "group-not-data-[status=idle]/button:opacity-0 motion-safe:group-not-data-[status=idle]/button:scale-50 motion-safe:group-not-data-[status=idle]/button:blur-[2px]",
            )}
          />
          <IconCheck
            aria-hidden="true"
            className={cn(
              iconClassName,
              "text-success group-not-data-[status=copied]/button:opacity-0 motion-safe:group-not-data-[status=copied]/button:scale-50 motion-safe:group-not-data-[status=copied]/button:blur-[2px]",
            )}
          />
          <IconX
            aria-hidden="true"
            className={cn(
              iconClassName,
              "text-destructive group-not-data-[status=failed]/button:opacity-0 motion-safe:group-not-data-[status=failed]/button:scale-50 motion-safe:group-not-data-[status=failed]/button:blur-[2px]",
            )}
          />
        </TooltipTrigger>
        <TooltipContent>{message || ariaLabel}</TooltipContent>
      </Tooltip>
      <span className="sr-only" aria-live="polite">
        {message && repeat ? `${message} ` : message}
      </span>
    </>
  );
};

export { CopyButton };
