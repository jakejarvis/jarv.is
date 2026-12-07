"use client";

import { useSyncExternalStore } from "react";

import { locale } from "@/lib/format";

const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
const absoluteFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
const exactFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

// largest first; anything under a minute reads as "now"
const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 365 * 86_400],
  ["month", 30 * 86_400],
  ["week", 7 * 86_400],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

const formatRelative = (date: Date, now: number) => {
  const seconds = Math.min(0, (date.getTime() - now) / 1000);
  const [unit, size] = units.find(([, unitSeconds]) => -seconds >= unitSeconds) ?? ["second", 1];
  return relativeFormat.format(unit === "second" ? 0 : Math.trunc(seconds / size), unit);
};

// the clock to the minute, so consecutive reads are equal; one shared timer ticks every subscriber at each minute
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

const tick = () => {
  timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!timer) timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
};
const getNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerNow = () => null;

/** "2 days ago" in the browser; the server, which can't know when it's read, renders the date instead. */
const RelativeTime = ({ date }: { date: Date }) => {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);

  return (
    <time dateTime={date.toISOString()} title={now === null ? undefined : exactFormat.format(date)}>
      {now === null ? absoluteFormat.format(date) : formatRelative(date, now)}
    </time>
  );
};

export { RelativeTime };
