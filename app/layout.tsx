import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Viewport } from "next";
import { JsonLd } from "react-schemaorg";
import type { Person, WebSite } from "schema-dts";

import { Dock } from "@/components/layout/dock";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { Providers } from "@/components/providers";
import authorConfig from "@/lib/config/author";
import siteConfig from "@/lib/config/site";
import { Inter, InterItalic, MonaspaceNeon } from "@/lib/fonts";
import { defaultMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { webShareScript } from "@/lib/web-share";

import "./globals.css";

export const metadata = defaultMetadata;

// Lets the page run under iOS Safari's floating toolbar, with env(safe-area-inset-*) reporting what it covers
export const viewport: Viewport = {
  viewportFit: "cover",
};

const RootLayout = ({ children }: LayoutProps<"/">) => (
  <html
    lang={process.env.NEXT_PUBLIC_SITE_LOCALE}
    className={cn(Inter.variable, InterItalic.variable, MonaspaceNeon.variable)}
    suppressHydrationWarning
  >
    <head>
      <script dangerouslySetInnerHTML={{ __html: webShareScript }} />

      <JsonLd<Person>
        item={{
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": `${process.env.NEXT_PUBLIC_BASE_URL}/#person`,
          name: authorConfig.name,
          description: siteConfig.tagline,
          url: process.env.NEXT_PUBLIC_BASE_URL!,
          image: [`${process.env.NEXT_PUBLIC_BASE_URL}/opengraph-image.jpg`],
          sameAs: [
            process.env.NEXT_PUBLIC_BASE_URL!,
            authorConfig.social?.mastodon?.replace(/^@([^@]+)@(.+)$/, "https://$2/@$1"),
            `https://github.com/${authorConfig.social?.github}`,
            `https://bsky.app/profile/${authorConfig.social?.bluesky}`,
            `https://twitter.com/${authorConfig.social?.twitter}`,
            `https://medium.com/@${authorConfig.social?.medium}`,
            `https://www.linkedin.com/in/${authorConfig.social?.linkedin}/`,
            `https://www.facebook.com/${authorConfig.social?.facebook}`,
            `https://www.instagram.com/${authorConfig.social?.instagram}/`,
          ],
        }}
      />

      <JsonLd<WebSite>
        item={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${process.env.NEXT_PUBLIC_BASE_URL}/#website`,
          name: siteConfig.name,
          url: process.env.NEXT_PUBLIC_BASE_URL,
          author: authorConfig.name,
          description: siteConfig.description,
          inLanguage: process.env.NEXT_PUBLIC_SITE_LOCALE,
          license: `https://spdx.org/licenses/${siteConfig.license}.html`,
        }}
      />
    </head>

    <body className="bg-background font-sans text-foreground antialiased">
      <Providers>
        <NavigationProgress />
        <div className="mx-auto w-full max-w-[40rem] viewport-fade px-6 pt-16 pb-(--dock-clearance) sm:pt-24">
          <main className="w-full text-md">{children}</main>
        </div>
        <Dock />
      </Providers>
      <Analytics />
      <SpeedInsights />
    </body>
  </html>
);

export default RootLayout;
