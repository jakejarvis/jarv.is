"use client";

import { memo, useEffect, useRef, useState } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// adapted from Jarvis UI's heatmap (https://ui.jarv.is), trimmed to what this site needs: no day selection, left to
// right only, and weeks that start on Sunday like GitHub's

type HeatmapDay = {
  /** An ISO date, such as `2026-09-15`. */
  date: string;
  count: number;
  /** The day's shade, from 0 to 4, when the data already has one (GitHub's does). Otherwise it comes from `thresholds`. */
  level?: number;
};

const DAY = 86_400_000;

const parseDate = (date: string) => {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(date);
  return match ? Date.UTC(+match[1], +match[2] - 1, +match[3]) : Number.NaN;
};

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);

const cellOf = (event: React.SyntheticEvent) =>
  event.target instanceof Element ? event.target.closest<HTMLElement>("[data-date]") : null;

// a short grace period lets the pointer cross the gap between days, or reach the tooltip, without it flickering shut
const createCloseTimer = () => {
  let timer: number | undefined;
  return {
    start: (callback: () => void) => {
      if (timer !== undefined) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        callback();
      }, 150);
    },
    clear: () => {
      window.clearTimeout(timer);
      timer = undefined;
    },
  };
};

// steps of the heatmap's color over the empty-day shade, so the ramp follows the theme
const levels = [
  "bg-muted",
  "bg-[color-mix(in_oklab,var(--heatmap-color)_32%,var(--muted))]",
  "bg-[color-mix(in_oklab,var(--heatmap-color)_56%,var(--muted))]",
  "bg-[color-mix(in_oklab,var(--heatmap-color)_80%,var(--muted))]",
  "bg-(--heatmap-color)",
];

const cellClassName = "size-(--cell) shrink-0 rounded-xs inset-ring-[0.5px] inset-ring-border";

const defaultFormatCount = (count: number) =>
  count === 0 ? "No events" : `${count} ${count === 1 ? "event" : "events"}`;

const HeatmapCell = memo(function HeatmapCell({
  date,
  level,
  label,
  tabbable,
}: {
  date: string;
  level: number;
  label: string;
  tabbable: boolean;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a table's layout can't wrap into flex rows like this
      role="gridcell"
      tabIndex={tabbable ? 0 : -1}
      aria-label={label}
      data-slot="heatmap-day"
      data-date={date}
      data-level={level}
      className={cn(
        cellClassName,
        levels[level],
        "outline-offset-1 focus-visible:outline-2 focus-visible:outline-foreground data-highlighted:outline-1 data-highlighted:outline-muted-foreground",
      )}
    />
  );
});

const Heatmap = ({
  data,
  endDate,
  weeks: weeksProp = 53,
  thresholds,
  formatCount = defaultFormatCount,
  label = "Activity",
  color = "var(--foreground)",
  locale = "en-US",
  className,
  style,
  ...rest
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** Each day's count. Missing days count as zero. */
  data: HeatmapDay[];
  /** The last day shown, as an ISO date. */
  endDate: string;
  /** How many weeks to show, ending with the week of `endDate`. */
  weeks?: number;
  /** The minimum count for each of the four shades, for days without a `level`. Defaults to quarters of the busiest day's count. */
  thresholds?: [number, number, number, number];
  /** Formats a count, such as `3 contributions`, for the tooltip, the total and screen readers. */
  formatCount?: (count: number) => string;
  /** Labels the heatmap for screen readers. */
  label?: string;
  /** The color of the busiest days. Any CSS color. */
  color?: string;
  /** The BCP 47 locale that formats the dates. */
  locale?: string;
}) => {
  const weeks = Math.max(1, Math.floor(weeksProp));

  const days = new Map<string, { count: number; level?: number }>();
  for (const day of data) {
    const time = parseDate(day.date);
    if (Number.isNaN(time) || !Number.isFinite(day.count)) continue;
    days.set(isoDate(time), { count: day.count, level: day.level });
  }

  const end = parseDate(endDate);
  if (Number.isNaN(end)) {
    throw new Error(`Heatmap's endDate must be an ISO date such as 2026-09-15, not "${endDate}"`);
  }
  const start = end - new Date(end).getUTCDay() * DAY - (weeks - 1) * 7 * DAY;

  let busiest = 0;
  let total = 0;
  for (const [date, { count }] of days) {
    const time = parseDate(date);
    if (time < start || time > end) continue;
    busiest = Math.max(busiest, count);
    total += count;
  }
  const [low, medium, high, highest] = thresholds ?? [
    1,
    Math.max(2, Math.ceil(busiest * 0.25)),
    Math.max(3, Math.ceil(busiest * 0.5)),
    Math.max(4, Math.ceil(busiest * 0.75)),
  ];
  const levelOf = (count: number) =>
    count >= highest ? 4 : count >= high ? 3 : count >= medium ? 2 : count >= low ? 1 : 0;

  const formats = {
    full: new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }),
    short: new Intl.DateTimeFormat(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
    range: new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }),
    month: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }),
  };

  // a month's label sits over the week its first day falls in; a partial first month is labeled only when the next
  // month's label is far enough away not to collide with it
  const months: { week: number; name: string; partial?: boolean }[] = [];
  for (let week = 0; week < weeks - 1; week++) {
    let first: number | null = null;
    for (let day = 0; day < 7; day++) {
      const time = start + (week * 7 + day) * DAY;
      if (time > end) break;
      if (new Date(time).getUTCDate() === 1) first = time;
    }
    if (first !== null) months.push({ week, name: formats.month.format(first) });
    else if (week === 0) months.push({ week, name: formats.month.format(start), partial: true });
  }
  if (months[0]?.partial && months[1] && months[1].week < 3) months.shift();

  const scrollerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // the one day in the grid that Tab lands on; arrow keys move it (a roving tabindex)
  const [focusDate, setFocusDate] = useState<string | null>(null);
  const tabbableDate =
    focusDate && parseDate(focusDate) >= start && parseDate(focusDate) <= end
      ? focusDate
      : isoDate(end);
  const [tooltip, setTooltip] = useState<{ date: string; cell: HTMLElement } | null>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [closeTimer] = useState(createCloseTimer);
  const pointerType = useRef("mouse");

  useEffect(() => closeTimer.clear, [closeTimer]);

  const showTooltip = (cell: HTMLElement) => {
    closeTimer.clear();
    setTooltip((current) =>
      current?.cell === cell ? current : { date: cell.dataset.date!, cell },
    );
    setTooltipOpen(true);
  };
  const hideTooltip = () => {
    closeTimer.clear();
    setTooltipOpen(false);
  };
  const hideTooltipSoon = () => closeTimer.start(hideTooltip);

  // on narrow screens the heatmap scrolls sideways: start at the most recent weeks
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, []);

  // a tap anywhere outside the heatmap closes a tooltip that a tap opened
  useEffect(() => {
    if (!tooltipOpen) return undefined;
    const dismiss = (event: PointerEvent) => {
      if (!rootRef.current || !event.composedPath().includes(rootRef.current)) {
        setTooltipOpen(false);
      }
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [tooltipOpen]);

  // outline the day the tooltip is describing
  useEffect(() => {
    const cell = tooltipOpen ? tooltip?.cell : null;
    if (!cell) return undefined;
    cell.setAttribute("data-highlighted", "");
    return () => cell.removeAttribute("data-highlighted");
  }, [tooltipOpen, tooltip]);

  // arrow keys move a day (up and down) or a week (left and right), Page Up and Page Down move four weeks, and
  // Home and End go to the ends of the row, or of the whole grid with Ctrl or Cmd
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const cell = cellOf(event);
    if (!cell) return;
    const time = parseDate(cell.dataset.date!);
    if (event.key === "Escape" && tooltipOpen) {
      hideTooltip();
      return;
    }
    const jump = event.key === "Home" || event.key === "End";
    if (event.altKey || ((event.ctrlKey || event.metaKey) && !jump)) return;
    const row = Math.round((time - start) / DAY) % 7;
    if ((event.key === "ArrowUp" && row === 0) || (event.key === "ArrowDown" && row === 6)) {
      event.preventDefault();
      return;
    }
    const firstInRow = start + row * DAY;
    let lastInRow = start + ((weeks - 1) * 7 + row) * DAY;
    if (lastInRow > end) lastInRow -= 7 * DAY;
    const weekSteps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      PageUp: -4,
      PageDown: 4,
    };
    let next: number;
    if (event.key === "Home") {
      next = event.ctrlKey || event.metaKey ? start : firstInRow;
    } else if (event.key === "End") {
      next = event.ctrlKey || event.metaKey ? end : lastInRow;
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      next = Math.min(end, time + (event.key === "ArrowUp" ? -DAY : DAY));
    } else if (event.key in weekSteps) {
      next = Math.min(lastInRow, Math.max(firstInRow, time + weekSteps[event.key] * 7 * DAY));
    } else {
      return;
    }
    event.preventDefault();
    const target = event.currentTarget.querySelector<HTMLElement>(`[data-date="${isoDate(next)}"]`);
    if (!target || target === cell) return;
    target.focus();
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const rows = Array.from({ length: 7 }, (_row, row) => (
    <div
      key={row}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- see HeatmapCell
      role="row"
      data-slot="heatmap-row"
      className="flex gap-(--gap)"
    >
      {Array.from({ length: weeks }, (_week, week) => {
        const time = start + (week * 7 + row) * DAY;
        if (time > end) {
          return (
            <span
              key={week}
              aria-hidden
              data-slot="heatmap-filler"
              className="size-(--cell) shrink-0"
            />
          );
        }
        const date = isoDate(time);
        const day = days.get(date);
        const count = day?.count ?? 0;
        return (
          <HeatmapCell
            key={week}
            date={date}
            level={Math.min(4, Math.max(0, day?.level ?? levelOf(count)))}
            label={`${formatCount(count)}, ${formats.full.format(time)}`}
            tabbable={date === tabbableDate}
          />
        );
      })}
    </div>
  ));

  return (
    <div
      ref={rootRef}
      data-slot="heatmap"
      className={cn(
        "@container/heatmap w-full min-w-0 text-xs text-muted-foreground tabular-nums",
        className,
      )}
      style={{ ["--heatmap-color" as string]: color, ...style }}
      {...rest}
    >
      <div
        data-slot="heatmap-frame"
        className="flex w-fit max-w-full flex-col gap-1 [--gap:2px]"
        style={{
          ["--weeks" as string]: weeks,
          // as large as fits the column, between 8px and 12px; below 8px the grid scrolls sideways instead
          ["--cell" as string]:
            "clamp(8px, (100cqw - 2px - (var(--weeks) - 1) * var(--gap)) / var(--weeks), 12px)",
        }}
      >
        <ScrollArea
          className="min-w-0 [--scroll-fade-size:1.25rem]"
          // the grid handles the keyboard itself, so the scroller stays out of the tab order
          viewportProps={{ ref: scrollerRef, tabIndex: -1 }}
        >
          <div data-slot="heatmap-months" aria-hidden className="relative ms-px h-5">
            {months.map(({ week, name }) => (
              <span
                key={week}
                data-slot="heatmap-month"
                className="absolute top-0 whitespace-nowrap"
                style={{ insetInlineStart: `calc(${week} * (var(--cell) + var(--gap)))` }}
              >
                {name}
              </span>
            ))}
          </div>
          <div
            role="grid"
            // focus belongs on a day; the grid itself only needs to be focusable for its role
            tabIndex={-1}
            aria-label={`${label}: ${formatCount(total)}, ${formats.range.formatRange(start, end).replace(/\s/g, " ")}`}
            aria-readonly
            data-slot="heatmap-grid"
            className="flex w-max flex-col gap-(--gap) p-px pb-3"
            onPointerOver={(event) => {
              const cell = cellOf(event);
              if (cell && event.pointerType !== "touch") showTooltip(cell);
            }}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") closeTimer.clear();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") hideTooltipSoon();
            }}
            onPointerDown={(event) => {
              pointerType.current = event.pointerType;
            }}
            // touch screens can't hover, so a tap shows a day's tooltip and a second tap on it hides it
            onClick={(event) => {
              const cell = cellOf(event);
              if (!cell || pointerType.current !== "touch") return;
              if (tooltipOpen && tooltip?.date === cell.dataset.date) hideTooltip();
              else showTooltip(cell);
            }}
            onFocus={(event) => {
              const cell = cellOf(event);
              if (!cell) return;
              setFocusDate(cell.dataset.date!);
              if (cell.matches(":focus-visible")) showTooltip(cell);
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) hideTooltip();
            }}
            onKeyDown={handleKeyDown}
          >
            {rows}
          </div>
        </ScrollArea>
        <div
          data-slot="heatmap-footer"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5"
        >
          <span data-slot="heatmap-total">{formatCount(total)} in the last year</span>
          {/* the shades from fewest to most; screen readers read each day's count instead */}
          <div aria-hidden data-slot="heatmap-legend" className="flex items-center gap-1">
            <span className="me-0.5">Less</span>
            {levels.map((level, index) => (
              <span
                key={level}
                data-slot="heatmap-legend-swatch"
                data-level={index}
                className={cn(cellClassName, "size-2.5", level)}
              />
            ))}
            <span className="ms-0.5">More</span>
          </div>
        </div>
      </div>
      <Tooltip
        open={tooltipOpen}
        onOpenChange={(open, eventDetails) => {
          // a press inside the grid is handled above; don't let the tooltip treat it as a press outside
          const grid = rootRef.current?.querySelector("[data-slot=heatmap-grid]");
          if (
            !open &&
            eventDetails.reason === "outside-press" &&
            grid &&
            eventDetails.event.composedPath().includes(grid)
          ) {
            eventDetails.cancel();
            return;
          }
          setTooltipOpen(open);
        }}
      >
        <TooltipContent
          anchor={tooltip?.cell}
          sideOffset={8}
          className="grid gap-0.5 rounded-md px-2 py-1.5 leading-4"
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch") closeTimer.clear();
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") hideTooltipSoon();
          }}
        >
          {tooltip && (
            <>
              <span data-slot="heatmap-tooltip-date">
                {formats.short.format(parseDate(tooltip.date))}
              </span>
              <span data-slot="heatmap-tooltip-count" className="font-normal text-muted-foreground">
                {formatCount(days.get(tooltip.date)?.count ?? 0)}
              </span>
            </>
          )}
        </TooltipContent>
      </Tooltip>
    </div>
  );
};

export { Heatmap, type HeatmapDay };
