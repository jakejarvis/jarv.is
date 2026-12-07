"use client";

import {
  IconAlertCircle,
  IconCheck,
  IconCircleHalf2,
  IconCode,
  IconHome,
  IconInfoCircle,
  IconLink,
  IconNotes,
  IconShare2,
  IconX,
} from "@tabler/icons-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";

import { toast, useToasts } from "@/components/ui/toast";
import type { ToastMessage } from "@/components/ui/toast";
import {
  createTooltipHandle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipViewport,
} from "@/components/ui/tooltip";
import type { TooltipHandle } from "@/components/ui/tooltip";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { canWebShare } from "@/lib/web-share";

/** An expanded error shrinks back to an alert icon after this long, unless the pointer or focus is on it */
const ERROR_COLLAPSE_MS = 6000;
/** Steady downward scroll before the island tucks away, so a short nudge leaves it in place */
const HIDE_THRESHOLD = 160;
/** Upward scroll before it returns; kept short so it comes back as soon as the reader asks */
const SHOW_THRESHOLD = 24;
/** Distance from the top or bottom of the page where the island always shows */
const EDGE_ZONE = 64;

/** Hover this long before a key's label shows; once one shows, the label follows the pointer between keys at once */
const TOOLTIP_DELAY_MS = 500;
/** Clears the glass: keys sit 3px inside the island's edge */
const TOOLTIP_OFFSET = 8;

/** The island's sliding, hiding and resizing curve. Tucking away runs shorter, at 300ms, than coming back */
const islandEase = "duration-400 ease-[cubic-bezier(0.32,0.72,0,1)]";

const itemClassName = cn(
  "relative flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground",
  "transition-[color,scale] duration-100 ease-out hover:text-foreground active:scale-[0.96]",
  // Zero offset keeps the ring inside the island's 4px padding, which clips anything further out
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-foreground",
  "aria-[current=page]:text-foreground",
);

/** 18px at a 1.75 stroke sits closer to Inter's 440 weight than Tabler's default 16px at 2 */
const iconProps = { stroke: 1.75, className: "size-[18px] shrink-0", "aria-hidden": true } as const;
/** Message icons sit beside 13px text, so they stay at 16px with the same stroke */
const messageIconProps = {
  stroke: 1.75,
  className: "size-4 shrink-0",
  "aria-hidden": true,
} as const;

/**
 * A 1px edge lit from above: masked down to the border ring of a `p-px` overlay, brightest at the
 * top in dark mode and darkest at the bottom in light mode.
 */
const specularEdgeClassName = cn(
  "pointer-events-none absolute rounded-[inherit] p-px",
  "[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
  "bg-linear-to-b from-foreground/6 via-foreground/9 to-foreground/16",
  "dark:from-foreground/22 dark:via-foreground/8 dark:to-foreground/3",
);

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
  {
    label: "Projects",
    href: "/projects",
    Icon: IconCode,
    isCurrent: (pathname: string) => pathname === "/projects",
  },
] as const;

type Size = { width: number; height: number };

const measure = (element: HTMLElement): Size => ({
  width: element.offsetWidth,
  height: element.offsetHeight,
});

/**
 * A callback ref that fills `elementRef` and keeps `size` in step with the element's own size for as long as that
 * element is mounted, so a remounted element is measured afresh
 */
const useMeasuredSize = <T extends HTMLElement>(elementRef: React.RefObject<T | null>) => {
  const [size, setSize] = useState<Size>();
  const ref = useCallback(
    (element: T) => {
      elementRef.current = element;
      const observer = new ResizeObserver(() => setSize(measure(element)));
      observer.observe(element);
      return () => {
        observer.disconnect();
        elementRef.current = null;
      };
    },
    [elementRef],
  );
  return [size, ref] as const;
};

/** One tooltip for every key, so it glides from key to key instead of each waiting out its own delay */
const DockTooltipContext = createContext<TooltipHandle<string> | null>(null);

/** A key on the island; `tip` is the label the dock's shared tooltip shows for it */
const DockKey = ({
  tip,
  render,
  children,
}: {
  tip: string;
  render: React.ReactElement;
  children: React.ReactNode;
}) => {
  const tooltip = useContext(DockTooltipContext);
  if (!tooltip) throw new Error("DockKey must be rendered inside the dock");

  return (
    <TooltipTrigger handle={tooltip} payload={tip} delay={TOOLTIP_DELAY_MS} render={render}>
      {children}
    </TooltipTrigger>
  );
};

const ThemeButton = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const next = resolvedTheme === "dark" ? "light" : "dark";

  // The resolved theme is unknown on the server, so the label stays theme-neutral to hydrate cleanly; the
  // tooltip only renders on the client, so it can name the theme
  return (
    <DockKey
      tip={`Switch to ${next} theme`}
      render={
        <button
          type="button"
          onClick={() => {
            setTheme(next);
            trackEvent("Theme Toggle", { to: next });
          }}
          aria-label="Toggle light and dark theme"
          className={itemClassName}
        />
      }
    >
      <IconCircleHalf2 {...iconProps} />
    </DockKey>
  );
};

/** An icon swap on a nav key: the outgoing icon shrinks and blurs away as the incoming one settles in its place */
const swapClassName =
  "transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-opacity";
const swappedOutClassName = "opacity-0 motion-safe:scale-25 motion-safe:blur-[4px]";

const noop = () => () => {};

/** Opens the system share sheet where the browser has one, and copies the link where it doesn't */
const ShareButton = () => {
  // The server can't tell, so the label hydrates as copy link and settles right after; the icons follow
  // `data-share-supported` on <html>, which is already set before first paint
  const share = useSyncExternalStore(noop, canWebShare, () => false);
  const copied = useToasts().some((message) => message.id === "dock-copy-link");

  // React's development remount resets <html> to the attributes it renders, dropping the one the head script set
  useLayoutEffect(() => {
    if (canWebShare()) document.documentElement.setAttribute("data-share-supported", "");
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.add({ title: "Link copied", type: "success", id: "dock-copy-link" });
      trackEvent("Share", { method: "copy-link", outcome: "completed" });
    } catch (error) {
      console.error("[dock] failed to copy link:", error);
      toast.add({
        title: "Unable to copy the link. Copy it from the address bar.",
        type: "error",
        id: "dock-copy-link-error",
      });
      trackEvent("Share", { method: "copy-link", outcome: "failed" });
    }
  };

  const handleClick = async () => {
    if (!canWebShare()) return copyLink();

    try {
      await navigator.share({ title: document.title, url: window.location.href });
      trackEvent("Share", { method: "share-sheet", outcome: "completed" });
    } catch (error) {
      // Closing the sheet rejects, as does a second press while it's still open (which the first press reports)
      if (error instanceof DOMException && error.name === "AbortError") {
        trackEvent("Share", { method: "share-sheet", outcome: "cancelled" });
        return;
      }
      if (error instanceof DOMException && error.name === "InvalidStateError") return;
      console.error("[dock] failed to share link:", error);
      await copyLink();
    }
  };

  const iconClassName = cn(iconProps.className, swapClassName);

  return (
    <DockKey
      tip={share ? "Share" : "Copy link"}
      render={
        <button
          type="button"
          onClick={handleClick}
          aria-label={share ? "Share this page" : "Copy link to this page"}
          // The check shows the copy landed when the island keeps the navigation up for a keyboard user (see Dock)
          className={cn(itemClassName, "grid place-items-center *:col-start-1 *:row-start-1")}
        />
      }
    >
      <IconShare2
        {...iconProps}
        className={cn(
          iconClassName,
          "hidden [[data-share-supported]_&]:block",
          copied && swappedOutClassName,
        )}
      />
      <IconLink
        {...iconProps}
        className={cn(
          iconClassName,
          "[[data-share-supported]_&]:hidden",
          copied && swappedOutClassName,
        )}
      />
      <IconCheck {...iconProps} className={cn(iconClassName, !copied && swappedOutClassName)} />
    </DockKey>
  );
};

const MessageIcon = ({ type }: { type: ToastMessage["type"] }) => {
  if (type === "error") {
    return (
      <IconAlertCircle
        {...messageIconProps}
        className={cn(messageIconProps.className, "text-destructive")}
      />
    );
  }

  if (type === "success") {
    return <IconCheck {...messageIconProps} />;
  }

  return <IconInfoCircle {...messageIconProps} />;
};

/**
 * Hides the island while the reader scrolls down and brings it back on the way up or near either end. Returns
 * whether it's hidden and a `reveal` that brings it back and starts the count over
 */
const useScrollHidden = (pathname: string) => {
  const [hidden, setHidden] = useState(false);
  // `travel` is the distance scrolled in the current direction; `settling` skips the next scroll, which on a new page is
  // the jump to its restored position rather than the reader scrolling
  const tracking = useRef({ page: "", lastY: 0, travel: 0, settling: false });

  // A new page starts with the island in view
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setHidden(false);
  }

  useEffect(() => {
    const state = tracking.current;
    if (state.page === pathname) return;
    state.page = pathname;
    state.travel = 0;
    state.settling = true;
  }, [pathname]);

  useEffect(() => {
    const state = tracking.current;
    state.lastY = Math.max(0, window.scrollY);
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - state.lastY;
      state.lastY = y;

      if (state.settling) {
        state.settling = false;
        return;
      }

      const nearTop = y < EDGE_ZONE;
      const nearEnd = y + window.innerHeight >= document.documentElement.scrollHeight - EDGE_ZONE;
      if (nearTop || nearEnd) {
        state.travel = 0;
        setHidden(false);
        return;
      }

      // `travel` resets whenever the direction flips, so small jitters never toggle the island; a frame that didn't
      // move keeps the count
      if (delta === 0) return;
      state.travel = Math.sign(delta) === Math.sign(state.travel) ? state.travel + delta : delta;
      if (state.travel > HIDE_THRESHOLD) setHidden(true);
      if (state.travel < -SHOW_THRESHOLD) setHidden(false);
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

  const reveal = () => {
    tracking.current.travel = 0;
    setHidden(false);
  };

  return [hidden, reveal] as const;
};

/**
 * Frosted-glass island fixed to the bottom of every page. It holds site navigation, theme and
 * share (copy link where the browser can't share); changes shape to show messages from `toast`;
 * follows reading progress on notes; and tucks away behind a handle while the reader scrolls down.
 */
const Dock = () => {
  const pathname = usePathname();
  const messages = useToasts();
  const [tooltip] = useState(() => createTooltipHandle<string>());

  const islandRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);

  const [scrollHidden, revealIsland] = useScrollHidden(pathname);
  // A mouse resting on the island; touch leaves no hover behind, so a tapped key never holds it in view
  const [hovered, setHovered] = useState(false);
  // Keyboard focus in the island holds it in view; a clicked key keeps focus without the reader being there
  const [focusVisibleWithin, setFocusVisibleWithin] = useState(false);
  const [keyboardInMessage, setKeyboardInMessage] = useState(false);
  const [keyboardInNav, setKeyboardInNav] = useState(false);
  // The island's width and height follow whichever layer is showing, so the glass can resize between them
  const [navSize, navMeasureRef] = useMeasuredSize(navRef);
  const [messageSize, messageMeasureRef] = useMeasuredSize(messageRef);

  // The newest success (or info) shows briefly; the newest error opens, then shrinks to an icon. A success waits
  // while a keyboard user is in the island, since covering the navigation or an open error would take their focus
  // away: the live region still announces it, and copy link swaps to a check in place
  const latestTransient = messages.findLast((message) => message.type !== "error");
  const transient = keyboardInNav || keyboardInMessage ? undefined : latestTransient;
  const error = messages.findLast((message) => message.type === "error");

  const [seenErrorKey, setSeenErrorKey] = useState<number>();
  const [errorOpen, setErrorOpen] = useState(false);
  if (error && error.key !== seenErrorKey) {
    setSeenErrorKey(error.key);
    setErrorOpen(true);
  }

  const active = transient ?? (error && errorOpen ? error : undefined);
  const mode = active ? "message" : "nav";

  // Keeps the last message rendered while it fades out
  const [shown, setShown] = useState<ToastMessage>();
  if (active && active.key !== shown?.key) {
    setShown(active);
  }

  // The highlight stays where it last was on pages outside the nav, so it fades instead of sliding
  const currentIndex = navItems.findIndex(({ isCurrent }) => isCurrent(pathname));
  const [highlightIndex, setHighlightIndex] = useState(Math.max(currentIndex, 0));
  if (currentIndex >= 0 && currentIndex !== highlightIndex) {
    setHighlightIndex(currentIndex);
  }

  // The island never slides out from under the pointer or keyboard focus
  const isHidden = scrollHidden && mode === "nav" && !focusVisibleWithin && !hovered;

  // The handle's peek teaches that it's there, so it plays once per visit: the dock stays mounted across pages, and
  // a peek that has started counts as seen once the handle goes away again
  const [peekStarted, setPeekStarted] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const [wasHidden, setWasHidden] = useState(isHidden);
  if (isHidden !== wasHidden) {
    setWasHidden(isHidden);
    if (!isHidden && peekStarted) setPeeked(true);
  }
  const size = mode === "nav" ? navSize : messageSize;

  // Keyed on the error, so a newer error gets its own full countdown
  const collapseKey =
    errorOpen && !transient && !hovered && !keyboardInMessage ? seenErrorKey : undefined;
  useEffect(() => {
    const timeout =
      collapseKey === undefined
        ? undefined
        : setTimeout(() => setErrorOpen(false), ERROR_COLLAPSE_MS);
    return () => clearTimeout(timeout);
  }, [collapseKey]);

  // An error covers the navigation, so one that arrives while a keyboard user is on a navigation control moves their
  // focus to its dismiss button. Keyed on the error too, so a newer error that replaces an open one does the same
  useLayoutEffect(() => {
    if (!errorOpen || seenErrorKey === undefined) return;
    const focused = document.activeElement;
    if (navRef.current?.contains(focused) && focused?.matches(":focus-visible")) {
      dismissRef.current?.focus();
    }
  }, [errorOpen, seenErrorKey]);

  const handleFocus = (event: React.FocusEvent) => {
    const inNav = Boolean(navRef.current?.contains(event.target));
    const focusVisible = event.target.matches(":focus-visible");
    setFocusVisibleWithin(focusVisible);
    setKeyboardInMessage(Boolean(messageRef.current?.contains(event.target)) && focusVisible);
    setKeyboardInNav(inNav && focusVisible);

    // Moving focus into the navigation puts the navigation back in view
    if (inNav) {
      if (transient) toast.close(transient.id);
      setErrorOpen(false);
    }
  };

  // The error's icon goes away as the error opens, so focus moves on to its dismiss button
  const openError = () => {
    flushSync(() => setErrorOpen(true));
    dismissRef.current?.focus();
  };

  const dismissError = () => {
    if (!error) return;

    const hadFocus = islandRef.current?.contains(document.activeElement);
    flushSync(() => {
      toast.close(error.id);
      setErrorOpen(false);
    });
    if (hadFocus) navRef.current?.querySelector<HTMLElement>("a, button")?.focus();
  };

  const layerClassName = "transition-opacity ease-out";
  // The island's layers fade on their own: opacity on the island itself would cut the glass off from
  // what's behind it (a backdrop root) and flatten the blur mid-animation
  const fadeClassName = cn(
    "transition-opacity",
    islandEase,
    "group-data-hidden/island:opacity-0 group-data-hidden/island:duration-300",
  );
  const activeLayerClassName = "opacity-100 duration-200 delay-75";
  const inactiveLayerClassName = "pointer-events-none opacity-0 duration-150";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-(--dock-offset) z-50 flex justify-center px-4 print:hidden">
      {/* Softens the text running under the island; leaves with it so reading gets the full window. iOS gets
          viewport-fade on the page instead (see globals.css) */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 -bottom-(--dock-offset) h-[calc(5rem+env(safe-area-inset-bottom))]",
          "supports-[-webkit-touch-callout:none]:hidden",
          "bg-linear-to-t from-background/85 via-background/45 via-45% to-transparent",
          "transition-opacity motion-reduce:transition-none",
          islandEase,
          isHidden && "opacity-0 duration-300",
        )}
      />

      <div
        ref={islandRef}
        data-hidden={isHidden || undefined}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false);
        }}
        onFocus={handleFocus}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          setFocusVisibleWithin(false);
          setKeyboardInMessage(false);
          setKeyboardInNav(false);
        }}
        style={size}
        className={cn(
          // 25px is concentric with the keys: their 20px radius, 4px of padding and this 1px edge
          "group/island pointer-events-auto relative box-content rounded-[25px] p-px",
          "transition-[width,height,translate]",
          islandEase,
          "data-hidden:pointer-events-none data-hidden:translate-y-[calc(100%+2rem)] data-hidden:duration-300",
          "supports-[-webkit-touch-callout:none]:data-hidden:translate-y-3",
          "motion-reduce:transition-none motion-reduce:data-hidden:translate-y-0",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 rounded-[inherit] bg-background/85 backdrop-blur-xl backdrop-saturate-150",
            "shadow-[0_1px_2px_rgb(0_0_0/0.06),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
            "dark:shadow-[0_1px_2px_rgb(0_0_0/0.3),0_12px_32px_-8px_rgb(0_0_0/0.6)]",
            fadeClassName,
          )}
        />

        <div
          className={cn(
            "relative flex size-full items-center justify-center overflow-hidden rounded-[24px]",
            fadeClassName,
          )}
        >
          <DockTooltipContext value={tooltip}>
            <nav
              ref={navMeasureRef}
              aria-label="Site"
              inert={mode !== "nav"}
              className={cn(
                "group/nav relative flex shrink-0 items-center gap-0.5 p-1",
                layerClassName,
                mode === "nav" ? activeLayerClassName : inactiveLayerClassName,
              )}
            >
              {/* A raised key under the current page; it dips with the key when that link is pressed */}
              <span
                aria-hidden="true"
                style={{ translate: `calc(${highlightIndex} * 2.625rem) 0` }}
                className={cn(
                  "absolute top-1 left-1 size-10 rounded-full",
                  "bg-card shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.08),0_2px_6px_rgb(0_0_0/0.06)]",
                  "dark:bg-foreground/14 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_1px_2px_rgb(0_0_0/0.5)]",
                  "transition-[translate,opacity,scale]",
                  islandEase,
                  "group-has-[[aria-current=page]:active]/nav:scale-[0.96] group-has-[[aria-current=page]:active]/nav:duration-100",
                  "motion-reduce:transition-opacity",
                  currentIndex < 0 && "opacity-0",
                )}
              />

              {navItems.map(({ label, href, Icon, isCurrent }) => (
                <DockKey
                  key={href}
                  tip={label}
                  render={
                    <Link
                      href={href}
                      aria-label={label}
                      aria-current={isCurrent(pathname) ? "page" : undefined}
                      className={itemClassName}
                    />
                  }
                >
                  <Icon {...iconProps} />
                </DockKey>
              ))}

              <div aria-hidden="true" className="mx-1.5 h-3.5 w-px shrink-0 bg-foreground/15" />

              <ThemeButton />
              <ShareButton />

              {error && !errorOpen && (
                <DockKey
                  tip="Show error"
                  render={
                    <button
                      type="button"
                      onClick={openError}
                      aria-label="Show error message"
                      className={itemClassName}
                    />
                  }
                >
                  <IconAlertCircle
                    {...iconProps}
                    className={cn(iconProps.className, "text-destructive")}
                  />
                </DockKey>
              )}
            </nav>
          </DockTooltipContext>

          <Tooltip handle={tooltip}>
            {({ payload }) => (
              <TooltipContent sideOffset={TOOLTIP_OFFSET}>
                <TooltipViewport>{payload}</TooltipViewport>
              </TooltipContent>
            )}
          </Tooltip>

          <div
            ref={messageMeasureRef}
            inert={mode === "nav"}
            className={cn(
              // A message runs on one line while it fits, up to a comfortable measure, and wraps past that. The
              // island's 1px edge is left out of the width so the glass stays inside the page's 1rem gutters
              "absolute top-1/2 left-1/2 flex min-h-12 w-max max-w-[min(calc(100vw-2rem-2px),32rem)] -translate-1/2 items-center gap-1 py-1 pl-4 text-sm",
              // The dismiss key's 40px target puts its X as far from the edge as the icon on the left
              shown?.type === "error" ? "pr-1" : "pr-4",
              layerClassName,
              mode === "message" ? activeLayerClassName : inactiveLayerClassName,
            )}
          >
            {shown && (
              <>
                {/* The icon sits with the first line, and wrapped lines keep the same 14px above and below as a
                single line in the 48px pill */}
                <p className="flex items-start gap-2.5 py-2.5 text-pretty">
                  <span className="flex h-lh shrink-0 items-center">
                    <MessageIcon type={shown.type} />
                  </span>
                  <span>{shown.title}</span>
                </p>
                {/* Stays centered on the message, however many lines it runs to */}
                {shown.type === "error" && (
                  <button
                    ref={dismissRef}
                    type="button"
                    onClick={dismissError}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") dismissError();
                    }}
                    aria-label="Dismiss error message"
                    className={itemClassName}
                  >
                    <IconX {...messageIconProps} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <span aria-hidden="true" className={cn(specularEdgeClassName, "inset-0", fadeClassName)} />

        {/* Reading progress runs inside the bottom edge, along its straight stretch between the curves, on pages
        whose content opts in (the reading: variant). Both progress bars remount per page, so each binds afresh to
        that page's article */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-[25px] bottom-0 hidden h-px overflow-hidden reading:block",
            fadeClassName,
            // A message changes the island's width, which would redraw the same percentage at a new length
            mode === "message" && "opacity-0",
          )}
        >
          <span key={pathname} className="block size-full reading-progress bg-foreground/70" />
        </span>
      </div>

      {/* A pointer shortcut only: keyboard focus reaches the island's controls directly and reveals it */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onMouseDown={(event) => event.preventDefault()}
        onClick={revealIsland}
        className={cn(
          // A 96 by 40 target, centered where the bar sits, so it's easy to tap with a thumb
          "group absolute bottom-[calc(max(0.75rem,env(safe-area-inset-bottom)-1rem)-var(--dock-offset))] left-1/2 flex h-10 w-24 -translate-x-1/2 items-center justify-center",
          "transition-opacity ease-out",
          isHidden
            ? "pointer-events-auto opacity-100 delay-150 duration-200"
            : "pointer-events-none opacity-0 duration-100",
        )}
      >
        {/* Grows out from its middle as the island slides away, in step with the handle fading in */}
        <span
          className={cn(
            "relative flex transition-[scale] motion-reduce:transition-none",
            islandEase,
            isHidden ? "scale-x-100 delay-150" : "scale-x-50",
          )}
        >
          {/* A bar ringed in the page's color and lifted on a soft shadow, so it stays clear over any content. It
          nudges up twice to catch the eye once, and stretches a little under the pointer */}
          <span
            className={cn(
              "relative h-[5px] w-11 overflow-hidden rounded-full transition-[width,background-color] duration-200 ease-out group-hover:w-13",
              "shadow-[0_0_0_2.5px_var(--background),0_2px_8px_2px_rgb(0_0_0/0.18)]",
              "dark:shadow-[0_0_0_2.5px_var(--background),0_2px_8px_2px_rgb(0_0_0/0.7)]",
              // Whatever shows through the bar's fill is frosted, like the island's glass
              "backdrop-blur-md backdrop-saturate-150",
              "bg-foreground/85 group-hover:bg-foreground dark:bg-foreground/80 dark:group-hover:bg-foreground",
              // Where content opts into reading progress, the bar is a track that fills at the solid bar's strength
              "reading:bg-foreground/25 reading:group-hover:bg-foreground/35",
              isHidden && !peeked && "motion-safe:animate-handle-peek",
            )}
            onAnimationStart={(event) => {
              if (event.animationName === "handle-peek") setPeekStarted(true);
            }}
          >
            <span
              key={pathname}
              className="absolute inset-0 hidden reading-progress bg-foreground/85 transition-colors duration-200 ease-out group-hover:bg-foreground dark:bg-foreground/80 dark:group-hover:bg-foreground reading:block"
            />
          </span>
        </span>
      </button>

      <output className="sr-only">
        {latestTransient && <span key={latestTransient.key}>{latestTransient.title}</span>}
      </output>
      <div role="alert" className="sr-only">
        {error && <span key={error.key}>{error.title}</span>}
      </div>
    </div>
  );
};

export { Dock };
