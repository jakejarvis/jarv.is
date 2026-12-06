"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

const Video = ({
  src,
  autoPlay,
  className,
  children,
  ...rest
}: Omit<Partial<React.ComponentProps<"video">>, "src"> & {
  src: string | string[] | undefined;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // "autoplay" only starts when the reader hasn't asked for reduced motion; the native controls
  // stay available either way so a looping clip can always be paused
  useEffect(() => {
    if (!autoPlay || !videoRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      videoRef.current.play().catch(() => {
        // blocked by the browser's autoplay policy; the controls still let the reader start it
      });
    }
  }, [autoPlay]);

  return (
    <video
      ref={videoRef}
      {...(typeof src === "string" ? { src } : {})}
      {...(autoPlay
        ? {
            preload: "auto",
            controls: true,
            playsInline: true, // safari autoplay workaround
            loop: true,
            muted: true,
          }
        : {
            preload: "metadata",
            controls: true,
            playsInline: true,
          })}
      crossOrigin="anonymous"
      className={cn("mx-auto block h-auto max-h-[500px] w-full rounded-md", className)}
      {...rest}
    >
      {Array.isArray(src) &&
        src.map((file) => {
          const extension = file.split(".").pop();

          if (extension === "vtt") {
            return (
              <track key={file} kind="subtitles" src={file} srcLang="en" label="English" default />
            );
          } else {
            return <source key={file} src={file} type={`video/${extension}`} />;
          }
        })}

      {children}
    </video>
  );
};

export { Video };
