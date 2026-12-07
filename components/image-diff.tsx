"use client";

import { getImageProps } from "next/image";
import { Children } from "react";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";

import { cn } from "@/lib/utils";

type ImageChildProps = Parameters<typeof getImageProps>[0];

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
      itemOne={<ReactCompareSliderImage {...beforeImageProps} className="size-full object-cover" />}
      itemTwo={<ReactCompareSliderImage {...afterImageProps} className="size-full object-cover" />}
      suppressHydrationWarning
    />
  );
};

export { ImageDiff };
