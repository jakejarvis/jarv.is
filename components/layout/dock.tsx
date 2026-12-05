"use client";

import {
  IconAlertCircle,
  IconCheck,
  IconCircleHalf2,
  IconHome,
  IconInfoCircle,
  IconLink,
  IconNotes,
  IconX,
} from "@tabler/icons-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { toast, useToasts } from "@/components/ui/toast";
import type { ToastMessage } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** an expanded error shrinks back to a dot after this long, unless the pointer or focus is on it */
const ERROR_COLLAPSE_MS = 6000;
/** steady downward scroll before the island tucks away, so a short nudge leaves it in place */
const HIDE_THRESHOLD = 160;
/** upward scroll before it returns; kept short so it comes back as soon as the reader asks */
const SHOW_THRESHOLD = 24;
/** distance from the top or bottom of the page where the island always shows */
const EDGE_ZONE = 64;

const itemClassName = cn(
  "relative flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground",
  "transition-[color,background-color] duration-120 ease-out",
  "hover:bg-foreground/5 hover:text-foreground active:scale-[0.96]",
  // zero offset keeps the ring inside the island's 4px padding, which clips anything further out
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-foreground",
  "aria-[current=page]:text-foreground",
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

const isNotePath = (pathname: string) => /^\/notes\/[^/]+\/?$/.test(pathname);

type Size = { width: number; height: number };

const measure = (element: HTMLElement): Size => ({
  width: element.offsetWidth,
  height: element.offsetHeight,
});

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
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.add({ title: "Link copied", type: "success", id: "dock-copy-link" });
    } catch (error) {
      console.error("[dock] failed to copy link:", error);
      toast.add({
        title: "Unable to copy the link. Copy it from the address bar.",
        type: "error",
        id: "dock-copy-link-error",
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy link to this page"
      className={itemClassName}
    >
      <IconLink className={iconClassName} aria-hidden="true" />
    </button>
  );
};

const MessageIcon = ({ type }: { type: ToastMessage["type"] }) => {
  if (type === "error") {
    return <IconAlertCircle className={cn(iconClassName, "text-destructive")} aria-hidden="true" />;
  }

  if (type === "success") {
    return <IconCheck className={iconClassName} aria-hidden="true" />;
  }

  return <IconInfoCircle className={iconClassName} aria-hidden="true" />;
};

/** hides the island while the reader scrolls down and brings it back on the way up or near either end */
const useScrollHidden = () => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY);
    let travel = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      lastY = y;

      const nearTop = y < EDGE_ZONE;
      const nearEnd = y + window.innerHeight >= document.documentElement.scrollHeight - EDGE_ZONE;
      if (nearTop || nearEnd) {
        travel = 0;
        setHidden(false);
        return;
      }

      // travel resets whenever the direction flips, so small jitters never toggle the island
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (travel > HIDE_THRESHOLD) setHidden(true);
      if (travel < -SHOW_THRESHOLD) setHidden(false);
    };

    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return [hidden, setHidden] as const;
};

/**
 * Frosted-glass island fixed to the bottom of every page. It holds site navigation, theme and
 * copy link; changes shape to show messages from `toast`; follows reading progress on notes; and
 * tucks away behind a handle while the reader scrolls down.
 */
const Dock = () => {
  const pathname = usePathname();
  const messages = useToasts();

  const islandRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const focusDismissRef = useRef(false);

  const [scrollHidden, setScrollHidden] = useScrollHidden();
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [focusInMessage, setFocusInMessage] = useState(false);
  const [sizes, setSizes] = useState<{ nav: Size; message: Size }>();

  // the newest success (or info) shows briefly; the newest error opens, then shrinks to a dot
  const transient = messages.findLast((message) => message.type !== "error");
  const error = messages.findLast((message) => message.type === "error");

  const [seenErrorKey, setSeenErrorKey] = useState<number>();
  const [errorOpen, setErrorOpen] = useState(false);
  if (error && error.key !== seenErrorKey) {
    setSeenErrorKey(error.key);
    setErrorOpen(true);
  }

  const active = transient ?? (error && errorOpen ? error : undefined);
  const mode = active ? "message" : "nav";

  // keeps the last message rendered while it fades out
  const [shown, setShown] = useState<ToastMessage>();
  if (active && active.key !== shown?.key) {
    setShown(active);
  }

  // a new page starts with the island in view
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setScrollHidden(false);
  }

  // the highlight stays where it last was on pages outside the nav, so it fades instead of sliding
  const currentIndex = navItems.findIndex(({ isCurrent }) => isCurrent(pathname));
  const [highlightIndex, setHighlightIndex] = useState(Math.max(currentIndex, 0));
  if (currentIndex >= 0 && currentIndex !== highlightIndex) {
    setHighlightIndex(currentIndex);
  }

  const isNote = isNotePath(pathname);
  const isHidden = scrollHidden && mode === "nav" && !focusWithin;
  const size = sizes?.[mode];

  // the island's width and height follow whichever layer is showing, so the glass can resize between them
  useEffect(() => {
    const nav = navRef.current;
    const message = messageRef.current;
    const observer = new ResizeObserver(() => {
      if (nav && message) setSizes({ nav: measure(nav), message: measure(message) });
    });
    if (nav) observer.observe(nav);
    if (message) observer.observe(message);
    return () => observer.disconnect();
  }, []);

  // keyed on the error, so a newer error gets its own full countdown
  const collapseKey =
    errorOpen && !transient && !hovered && !focusInMessage ? seenErrorKey : undefined;
  useEffect(() => {
    const timeout =
      collapseKey === undefined
        ? undefined
        : setTimeout(() => setErrorOpen(false), ERROR_COLLAPSE_MS);
    return () => clearTimeout(timeout);
  }, [collapseKey]);

  // reopening an error from its dot moves focus to the dismiss button, since the dot goes away
  useEffect(() => {
    if (errorOpen && focusDismissRef.current) {
      focusDismissRef.current = false;
      dismissRef.current?.focus();
    }
  }, [errorOpen]);

  const handleFocus = (event: React.FocusEvent) => {
    setFocusWithin(true);
    setFocusInMessage(Boolean(messageRef.current?.contains(event.target)));

    // moving focus into the navigation puts the navigation back in view
    if (navRef.current?.contains(event.target)) {
      if (transient) toast.close(transient.id);
      setErrorOpen(false);
    }
  };

  const openError = () => {
    focusDismissRef.current = true;
    setErrorOpen(true);
  };

  const dismissError = () => {
    if (!error) return;

    const hadFocus = islandRef.current?.contains(document.activeElement);
    toast.close(error.id);
    setErrorOpen(false);
    if (hadFocus) navRef.current?.querySelector<HTMLElement>("a, button")?.focus();
  };

  const layerClassName = "transition-opacity ease-out";
  const activeLayerClassName = "opacity-100 duration-200 delay-75";
  const inactiveLayerClassName = "pointer-events-none opacity-0 duration-150";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] print:hidden">
      {/* softens the text running under the island; leaves with it so reading gets the full window */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 bottom-0 h-[calc(5rem+env(safe-area-inset-bottom))]",
          "bg-linear-to-t from-background/85 via-background/45 via-45% to-transparent",
          "transition-opacity duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          isHidden && "opacity-0",
        )}
      />

      <div
        ref={islandRef}
        data-hidden={isHidden || undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={handleFocus}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          setFocusWithin(false);
          setFocusInMessage(false);
        }}
        style={size}
        className={cn(
          "pointer-events-auto relative box-content flex items-center justify-center overflow-hidden rounded-[1.5rem]",
          "border border-border bg-background/70 backdrop-blur-xl backdrop-saturate-150",
          "shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_1px_2px_rgb(0_0_0/0.06),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_1px_2px_rgb(0_0_0/0.3),0_12px_32px_-8px_rgb(0_0_0/0.6)]",
          "transition-[width,height,translate,opacity] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)]",
          "data-hidden:pointer-events-none data-hidden:translate-y-[calc(100%+2rem)] data-hidden:opacity-0",
          "motion-reduce:transition-opacity motion-reduce:data-hidden:translate-y-0",
        )}
      >
        <nav
          ref={navRef}
          aria-label="Site"
          className={cn(
            "relative flex shrink-0 items-center gap-0.5 p-1",
            layerClassName,
            mode === "nav" ? activeLayerClassName : inactiveLayerClassName,
          )}
        >
          <span
            aria-hidden="true"
            style={{ translate: `calc(${highlightIndex} * 2.625rem) 0` }}
            className={cn(
              "absolute top-1 left-1 size-10 rounded-full bg-foreground/8 dark:bg-foreground/12",
              "transition-[translate,opacity] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-opacity",
              currentIndex < 0 && "opacity-0",
            )}
          />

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

          <div aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />

          <ThemeButton />
          <CopyLinkButton />

          {error && !errorOpen && (
            <button
              type="button"
              onClick={openError}
              aria-label="Show error message"
              className={itemClassName}
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-destructive" />
            </button>
          )}
        </nav>

        <div
          ref={messageRef}
          inert={mode === "nav"}
          className={cn(
            "absolute top-1/2 left-1/2 flex min-h-12 w-max max-w-[calc(100vw-2rem)] -translate-1/2 items-center gap-2.5 py-1 pl-4 text-sm",
            shown?.type === "error" ? "pr-1" : "pr-4",
            layerClassName,
            mode === "message" ? activeLayerClassName : inactiveLayerClassName,
          )}
        >
          {shown && (
            <>
              <MessageIcon type={shown.type} />
              <span className="py-2 text-pretty">{shown.title}</span>
              {shown.type === "error" && (
                <button
                  ref={dismissRef}
                  type="button"
                  onClick={dismissError}
                  aria-label="Dismiss error message"
                  className={itemClassName}
                >
                  <IconX className={iconClassName} aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>

        {isNote && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 bottom-[3px] h-[1.5px] reading-progress rounded-full bg-foreground/50"
          />
        )}
      </div>

      {/* a pointer shortcut only: keyboard focus reaches the island's controls directly and reveals it */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setScrollHidden(false)}
        className={cn(
          "group absolute bottom-[max(0.5rem,calc(env(safe-area-inset-bottom)-0.5rem))] left-1/2 flex h-6 w-16 -translate-x-1/2 items-center justify-center",
          "transition-opacity ease-out",
          isHidden
            ? "pointer-events-auto opacity-100 delay-150 duration-200"
            : "pointer-events-none opacity-0 duration-100",
        )}
      >
        {/* the island's own glass in miniature, so the bar stays legible over any content */}
        <span className="flex h-3.5 w-14 items-center justify-center rounded-full border border-border bg-background/70 shadow-[0_2px_8px_rgb(0_0_0/0.12)] backdrop-blur-xl backdrop-saturate-150">
          <span
            className={cn(
              "relative h-1 w-9 overflow-hidden rounded-full transition-colors duration-120 ease-out",
              isNote
                ? "bg-foreground/20 group-hover:bg-foreground/30"
                : "bg-foreground/45 group-hover:bg-foreground/65",
            )}
          >
            {isNote && <span className="absolute inset-0 reading-progress bg-foreground/70" />}
          </span>
        </span>
      </button>

      <output className="sr-only">
        {transient && <span key={transient.key}>{transient.title}</span>}
      </output>
      <div role="alert" className="sr-only">
        {error && <span key={error.key}>{error.title}</span>}
      </div>
    </div>
  );
};

export { Dock };
