"use client";

import { getImageProps } from "next/image";
import { Children } from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
  useReactCompareSliderContext,
} from "react-compare-slider";

import { cn } from "@/lib/utils";

type ImageChildProps = Parameters<typeof getImageProps>[0];

const lineClassName = cn(
  "w-0.5 grow bg-white",
  "shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_0_6px_rgb(0_0_0/0.3)]",
);

const arrowClassName = "transition-[translate] duration-150 ease-out motion-reduce:transition-none";

const ImageDiffArrows = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 18 10"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinejoin="round"
    className="h-2.5 w-4.5"
  >
    <path
      d="M6 1.5v7L1.5 5z"
      className={cn(
        arrowClassName,
        "group-hover/knob:-translate-x-px group-data-dragging/knob:-translate-x-0.5",
      )}
    />
    <path
      d="M12 1.5v7L16.5 5z"
      className={cn(
        arrowClassName,
        "group-hover/knob:translate-x-px group-data-dragging/knob:translate-x-0.5",
      )}
    />
  </svg>
);

const ImageDiffHandle = () => {
  const { isDragging } = useReactCompareSliderContext();

  return (
    <div className="flex h-full cursor-ew-resize flex-col items-center">
      <div className={lineClassName} />
      <div
        data-dragging={isDragging || undefined}
        className={cn(
          "group/knob pointer-events-auto relative grid size-10 shrink-0 place-items-center rounded-full",
          "bg-white/80 text-neutral-800 backdrop-blur-md backdrop-saturate-150",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_0.5px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.15),0_4px_12px_-2px_rgb(0_0_0/0.3)]",
          "transition-[scale,box-shadow] duration-150 ease-out",
          "hover:scale-105",
          "data-dragging:scale-110 data-dragging:shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_4px_rgb(0_0_0/0.15),0_8px_20px_-4px_rgb(0_0_0/0.35)]",
          "in-focus-visible:outline-2 in-focus-visible:outline-offset-2 in-focus-visible:outline-white",
          "motion-reduce:transition-none",
        )}
      >
        <ImageDiffArrows />
      </div>
      <div className={lineClassName} />
    </div>
  );
};

const ImageDiff = ({
  children,
  className,
}: {
  children: React.ReactElement<ImageChildProps>[];
  className?: string;
}) => {
  const childrenArray = Children.toArray(children);
  if (childrenArray.length !== 2) {
    console.error("ImageDiff must have exactly two children (before and after images)");
    return null;
  }

  const [before, after] = children;

  const imageSrc = before.props.src;
  const aspectRatio =
    typeof imageSrc === "object" && "width" in imageSrc && "height" in imageSrc
      ? imageSrc.width / imageSrc.height
      : 16 / 9;

  // Strips the MDX className (margins, etc.), which would break the slider's layout
  const beforeImageProps = getImageProps(before.props).props;
  const afterImageProps = getImageProps(after.props).props;

  return (
    <ReactCompareSlider
      className={cn("not-prose my-7 w-full max-w-full overflow-hidden rounded-md", className)}
      style={{ aspectRatio }}
      handle={<ImageDiffHandle />}
      itemOne={<ReactCompareSliderImage {...beforeImageProps} className="size-full object-cover" />}
      itemTwo={<ReactCompareSliderImage {...afterImageProps} className="size-full object-cover" />}
      suppressHydrationWarning
    />
  );
};

export { ImageDiff };
