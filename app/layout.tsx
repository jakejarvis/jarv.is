import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "react-schemaorg";
import type { Person, WebSite } from "schema-dts";

import { Dock } from "@/components/layout/dock";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toast";
import authorConfig from "@/lib/config/author";
import siteConfig from "@/lib/config/site";
import { Inter, InterItalic, JetBrainsMono } from "@/lib/fonts";
import { defaultMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

import "./globals.css";

export const metadata = defaultMetadata;

const RootLayout = ({ children }: LayoutProps<"/">) => (
  <html
    lang={process.env.NEXT_PUBLIC_SITE_LOCALE}
    className={cn(Inter.variable, InterItalic.variable, JetBrainsMono.variable)}
    suppressHydrationWarning
  >
    <head>
      <JsonLd<Person>
        item={{
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": `${process.env.NEXT_PUBLIC_BASE_URL}/#person`,
          name: authorConfig.name,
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
        <div className="mx-auto w-full max-w-[40rem] px-6 pt-16 pb-32 sm:pt-24">
          <main className="w-full text-body">{children}</main>
          <Footer />
        </div>
        <Dock />
        <Toaster />
      </Providers>
      <Analytics />
    </body>
  </html>
);

export default RootLayout;
