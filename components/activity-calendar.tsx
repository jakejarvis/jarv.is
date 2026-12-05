"use client";

import { Heatmap, type HeatmapDay } from "@/components/ui/heatmap";

const numberFormat = new Intl.NumberFormat("en-US");

const ActivityCalendar = ({
  data,
  noun = "thing",
  ...rest
}: Omit<React.ComponentProps<typeof Heatmap>, "data" | "endDate" | "formatCount" | "label"> & {
  /** Sorted oldest first, as GitHub returns it. */
  data: HeatmapDay[];
  noun?: string;
}) => {
  const endDate = data.at(-1)?.date;
  if (!endDate) return null;

  return (
    <Heatmap
      data={data}
      endDate={endDate}
      formatCount={(count) =>
        `${count === 0 ? "No" : numberFormat.format(count)} ${noun}${count === 1 ? "" : "s"}`
      }
      label={`${noun[0].toUpperCase()}${noun.slice(1)} calendar`}
      {...rest}
    />
  );
};

export { ActivityCalendar };
