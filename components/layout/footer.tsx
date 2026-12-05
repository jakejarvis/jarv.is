import Link from "next/link";

import siteConfig from "@/lib/config/site";

const Footer = () => (
  <footer className="mt-20 w-full text-sm text-muted-foreground">
    Content{" "}
    <Link href="/license" className="link-subtle">
      {siteConfig.license}
    </Link>
    {" · "}
    <a
      href={`https://github.com/${process.env.NEXT_PUBLIC_GITHUB_REPO}`}
      target="_blank"
      rel="noopener noreferrer"
      className="link-subtle"
    >
      Source
    </a>
  </footer>
);

export { Footer };
