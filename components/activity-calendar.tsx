"use client";

import { useEffect, useRef, useState } from "react";
import {
  type Activity,
  ActivityCalendar as ActivityCalendarPrimitive,
} from "react-activity-calendar";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipViewport,
  createTooltipHandle,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const ActivityCalendar = ({
  data,
  noun = "thing",
  className,
  ...rest
}: React.ComponentProps<"div"> & {
  data: Activity[];
  noun?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  // one tooltip shared by every day, so it glides from block to block instead of popping in and out
  const [tooltip] = useState(() => createTooltipHandle<string>());

  // on narrow screens the calendar scrolls sideways: start at the most recent weeks, and make the
  // scroller keyboard-focusable (Safari doesn't do this for scroll containers on its own)
  useEffect(() => {
    const scroller = containerRef.current?.querySelector<HTMLElement>(
      ".react-activity-calendar__scroll-container",
    );
    if (!scroller) return;

    scroller.scrollLeft = scroller.scrollWidth;
    scroller.tabIndex = 0;
    scroller.setAttribute("role", "region");
    scroller.setAttribute("aria-label", `${noun[0].toUpperCase()}${noun.slice(1)} calendar`);
  }, [noun]);

  // heavily inspired by https://github.com/grubersjoe/react-github-calendar
  return (
    <div
      ref={containerRef}
      className={cn(
        String.raw`**:[.react-activity-calendar\_\_count,.react-activity-calendar\_\_legend-month,.react-activity-calendar\_\_legend-colors]:text-muted-foreground`,
        // focus ring for the (now focusable) scroll container, matching links
        String.raw`**:[.react-activity-calendar\_\_scroll-container]:rounded-sm **:[.react-activity-calendar\_\_scroll-container:focus-visible]:outline-2 **:[.react-activity-calendar\_\_scroll-container:focus-visible]:outline-offset-4 **:[.react-activity-calendar\_\_scroll-container:focus-visible]:outline-foreground`,
        // monochrome ramp: steps of the foreground color over the background, so it follows the theme
        "[--activity-0:var(--muted)] [--activity-1:color-mix(in_oklch,var(--foreground)_22%,transparent)] [--activity-2:color-mix(in_oklch,var(--foreground)_42%,transparent)] [--activity-3:color-mix(in_oklch,var(--foreground)_66%,transparent)] [--activity-4:var(--foreground)]",
        className,
      )}
      {...rest}
    >
      <ActivityCalendarPrimitive
        data={data}
        colorScheme="dark"
        theme={{
          // this isn't actually locked to dark mode, we just take over theming using CSS like everywhere else
          dark: [
            "var(--activity-0)",
            "var(--activity-1)",
            "var(--activity-2)",
            "var(--activity-3)",
            "var(--activity-4)",
          ],
        }}
        labels={{
          totalCount: `{{count}} ${noun}s in the last year`,
        }}
        maxLevel={4}
        renderBlock={(block, activity) => (
          <TooltipTrigger
            handle={tooltip}
            payload={`${activity.count === 0 ? "No" : activity.count} ${noun}${activity.count === 1 ? "" : "s"} on ${new Date(activity.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
            openOnTap
            render={block}
          />
        )}
        // 53 weeks of 8px blocks + 2px gaps fit the 592px text column without scrolling
        blockSize={8}
        blockMargin={2}
        blockRadius={2}
        fontSize={12}
      />
      <Tooltip handle={tooltip}>
        {({ payload }) => (
          <TooltipContent sideOffset={8}>
            <TooltipViewport>{payload}</TooltipViewport>
          </TooltipContent>
        )}
      </Tooltip>
    </div>
  );
};

export { ActivityCalendar };
