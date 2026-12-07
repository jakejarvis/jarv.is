import type { MetadataRoute } from "next";

import siteConfig from "@/lib/config/site";

const manifest = (): MetadataRoute.Manifest => {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    lang: process.env.NEXT_PUBLIC_SITE_LOCALE,
    icons: [
      {
        src: "/icon.png",
        sizes: "any",
        type: "image/png",
      },
    ],
    display: "browser",
    start_url: "/",
  };
};

export default manifest;
