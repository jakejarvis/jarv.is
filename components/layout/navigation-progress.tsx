"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";

// Matches the skeletons' delay, so a navigation that lands quickly never shows a bar
const SHOW_DELAY_MS = 120;
// Once shown, the bar stays long enough to read as progress rather than a flicker
const MIN_VISIBLE_MS = 300;
// A navigation that never lands (an error, or one the router dropped) can't leave the bar running
const TIMEOUT_MS = 15_000;

const CREEP_MS = 8000;
// Where the creep heads, as a translateX percentage
const CREEP_TO_PERCENT = -12;
const FINISH_MS = 240;
const FADE_MS = 200;
const easeOutQuint = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The pathname a click is headed to, if it starts a client-side navigation to another page. */
const getClientNavigationTarget = (event: MouseEvent): string | null => {
  // A Next.js <Link> prevents the default only when it takes over the navigation itself: never for
  // modifier-clicks, other buttons, other targets or downloads, which the browser handles
  if (!event.defaultPrevented || !(event.target instanceof Element)) return null;

  const anchor = event.target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return null;

  const url = new URL(anchor.href);
  return url.origin === window.location.origin ? url.pathname : null;
};

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A hairline across the top of the window while a navigation waits on the network. It only shows when the next page
 * hasn't arrived within a moment (prefetched pages land before that), creeps toward the end on an easing that never
 * quite gets there, then fills and fades as soon as the URL changes; skeletons cover whatever streams in after that.
 */
const NavigationProgress = () => {
  const pathname = usePathname();

  // The pathname a pending navigation is leaving; the navigation has landed once the pathname moves off it
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setPendingFrom(null);
  }
  const pending = pendingFrom !== null;

  // A navigation to the current page replaces any that's still pending, so the URL will never move off it
  const startNavigation = useEffectEvent((target: string) => {
    setPendingFrom(target === pathname ? null : pathname);
  });

  useEffect(() => {
    // Registered on window, so it runs after React's own click handling, where <Link> decides whether to navigate
    const handleClick = (event: MouseEvent) => {
      const target = getClientNavigationTarget(event);
      if (target !== null) startNavigation(target);
    };

    // Back and forward: the location has already changed, but the router hasn't rendered it yet
    const handlePopState = () => startNavigation(window.location.pathname);

    window.addEventListener("click", handleClick);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("click", handleClick);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    if (!pending) return undefined;
    const timeout = setTimeout(() => setPendingFrom(null), TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [pending]);

  const barRef = useRef<HTMLDivElement>(null);
  // Bumped by every navigation, so a finish still playing out from an earlier one never hides a newer bar
  const generation = useRef({ count: 0 });

  useEffect(() => {
    const bar = barRef.current;
    if (!pending || !bar) return undefined;

    const counter = generation.current;
    const current = ++counter.count;
    const reduceMotion = prefersReducedMotion();
    let shownAt: number | null = null;

    const show = () => {
      // A bar still finishing from the last navigation carries on from where it is, and never slides back
      const style = bar.hidden ? null : getComputedStyle(bar);
      const fromPercent = style
        ? (new DOMMatrixReadOnly(style.transform).m41 / bar.offsetWidth) * 100
        : -100;
      const toPercent = Math.max(fromPercent, CREEP_TO_PERCENT);
      const fromOpacity = style?.opacity ?? (reduceMotion ? "0" : "1");

      for (const animation of bar.getAnimations()) animation.cancel();
      bar.hidden = false;
      shownAt = performance.now();

      if (reduceMotion) {
        bar.animate([{ opacity: fromOpacity }, { opacity: 1 }], {
          duration: FADE_MS,
          fill: "forwards",
        });
      } else {
        // Quick at first, then barely moving: it never reaches the end on its own
        bar.animate(
          [
            { transform: `translateX(${fromPercent}%)`, opacity: fromOpacity },
            { transform: `translateX(${toPercent}%)`, opacity: 1 },
          ],
          { duration: CREEP_MS, easing: "cubic-bezier(0.1, 0.7, 0.2, 1)", fill: "forwards" },
        );
      }
    };

    let showTimer: ReturnType<typeof setTimeout> | undefined;
    if (bar.hidden) {
      showTimer = setTimeout(show, SHOW_DELAY_MS);
    } else {
      show();
    }

    return () => {
      clearTimeout(showTimer);
      if (shownAt === null) return;

      const isStale = () => counter.count !== current;
      const hide = () => {
        if (isStale()) return;
        for (const animation of bar.getAnimations()) animation.cancel();
        bar.hidden = true;
      };

      const finish = async () => {
        if (isStale()) return;

        if (!reduceMotion) {
          // Pick up from wherever the creep has got to, rather than jumping back to its start
          const from = getComputedStyle(bar).transform;
          for (const animation of bar.getAnimations()) animation.cancel();
          await bar.animate([{ transform: from }, { transform: "translateX(0)" }], {
            duration: FINISH_MS,
            easing: easeOutQuint,
            fill: "forwards",
          }).finished;
        }

        if (isStale()) return;
        await bar.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: FADE_MS,
          easing: "ease-out",
          fill: "forwards",
        }).finished;
        hide();
      };

      const remaining = MIN_VISIBLE_MS - (performance.now() - shownAt);
      // A newer navigation cancels these animations, which rejects their promises; that one now owns the bar
      setTimeout(() => finish().catch(() => {}), Math.max(0, remaining));
    };
  }, [pending]);

  return (
    <div
      ref={barRef}
      hidden
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-[100] h-0.5 print:hidden"
    >
      {/* The body runs at half strength and the leading edge brightens to full ink, so the moving front glints */}
      <div className="size-full rounded-r-full bg-linear-to-r from-foreground/45 from-[calc(100%-6rem)] to-foreground" />
      {/* In the dark, the leading edge also casts a soft halo, the classic bar's glow done in ink rather than color */}
      <div className="absolute -inset-y-1 right-0 hidden w-24 bg-linear-to-r from-transparent to-foreground opacity-35 blur-[5px] dark:block" />
    </div>
  );
};

export { NavigationProgress };
