import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Video } from "@/components/video";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: null,
  openGraph: {},
  alternates: {
    canonical: null,
  },
};

const Page = () => (
  <>
    <Breadcrumb />
    <h1 className="mb-1.5 text-lg font-medium">Page not found</h1>
    <p className="text-muted-foreground">
      Nothing lives at this address.{" "}
      <Link href="/" className="text-foreground link-subtle">
        Go home
      </Link>
    </p>

    <Video
      src="https://ijyxfbpcm3itvdly.public.blob.vercel-storage.com/not-found-SAtLyNyc7gVhveYxr6o1ITd9CSXo5X.mp4"
      autoPlay
      className="mt-section aspect-[16/11] w-full rounded-md"
    />
  </>
);

export default Page;
