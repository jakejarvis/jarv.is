"use client";

import YouTubeEmbed from "react-lite-youtube-embed";

// lite-youtube-embed CSS is imported in app/global.css to save a request

const YouTube = ({
  title = "YouTube video",
  ...rest
}: Omit<React.ComponentProps<typeof YouTubeEmbed>, "title"> & {
  title?: string;
}) => (
  <YouTubeEmbed
    cookie={false}
    containerElement="div"
    title={title}
    // the library's own class plus the radius every other piece of media on the site uses
    wrapperClass="yt-lite overflow-hidden rounded-md"
    {...rest}
  />
);

export { YouTube };
