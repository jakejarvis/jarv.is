"use client";

import { useSyncExternalStore } from "react";

import { locale } from "@/lib/format";

const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
const absoluteFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });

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
  return relativeFormat.format(unit === "second" ? 0 : Math.round(seconds / size), unit);
};

// the clock to the minute, so consecutive reads are equal; there's no live updating, so nothing to subscribe to
const subscribe = () => () => {};
const getNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerNow = () => null;

/** "2 days ago" in the browser; the server, which can't know when it's read, renders the date instead. */
const RelativeTime = ({ date }: { date: Date }) => {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);

  return (
    <time dateTime={date.toISOString()} title={date.toISOString()}>
      {now === null ? absoluteFormat.format(date) : formatRelative(date, now)}
    </time>
  );
};

export { RelativeTime };
