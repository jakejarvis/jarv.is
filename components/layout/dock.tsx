"use client";

import { IconCheck, IconCircleHalf2, IconHome, IconLink, IconNotes } from "@tabler/icons-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const itemClassName = cn(
  "flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground",
  "transition-[color,background-color] duration-120 ease-out",
  "hover:bg-muted hover:text-foreground active:scale-[0.96]",
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
  "aria-[current=page]:bg-muted aria-[current=page]:text-foreground",
);

const iconClassName = "size-4 shrink-0";

const navItems = [
  {
    label: "Home",
    href: "/",
    Icon: IconHome,
    isCurrent: (pathname: string) => pathname === "/",
  },
  {
    label: "Notes",
    href: "/notes",
    Icon: IconNotes,
    isCurrent: (pathname: string) => pathname === "/notes" || pathname.startsWith("/notes/"),
  },
] as const;

const ThemeButton = () => {
  const { resolvedTheme, setTheme } = useTheme();

  // the resolved theme is unknown on the server, so the label stays theme-neutral to hydrate cleanly
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle light and dark theme"
      className={itemClassName}
    >
      <IconCircleHalf2 className={iconClassName} aria-hidden="true" />
    </button>
  );
};

const CopyLinkButton = () => {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      console.error("[dock] failed to copy link:", error);
      toast.add({
        title: "Unable to copy the link. Copy it from the address bar.",
        type: "error",
        timeout: 0,
      });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        // the visible "Copied" stays part of the accessible name (WCAG 2.5.3)
        aria-label={copied ? "Copied link to this page" : "Copy link to this page"}
        className={itemClassName}
      >
        {copied ? (
          <>
            <IconCheck className={iconClassName} aria-hidden="true" />
            <span className="text-foreground">Copied</span>
          </>
        ) : (
          <IconLink className={iconClassName} aria-hidden="true" />
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </>
  );
};

/** Floating pill fixed to the bottom of every page: site navigation, theme, and copy link. */
const Dock = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Site"
      className={cn(
        "fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 print:hidden",
        "flex items-center gap-0.5 rounded-full border border-border bg-background/85 p-1",
        "shadow-[0_8px_24px_rgb(0_0_0/0.12)] backdrop-blur-md",
      )}
    >
      {navItems.map(({ label, href, Icon, isCurrent }) => (
        <Link
          key={href}
          href={href}
          aria-label={label}
          aria-current={isCurrent(pathname) ? "page" : undefined}
          className={itemClassName}
        >
          <Icon className={iconClassName} aria-hidden="true" />
        </Link>
      ))}

      <div aria-hidden="true" className="mx-1 h-5 w-px bg-border" />

      <ThemeButton />
      <CopyLinkButton />
    </nav>
  );
};

export { Dock };
