"use client";

import { useEffect } from "react";

import { ComicNeue } from "@/lib/fonts";

// This has to be an effect, not a rendered <style>: with cacheComponents, Next keeps the last pages mounted inside a
// hidden <Activity>, so a rendered <style> would keep styling every page visited afterwards, while an effect's cleanup
// runs as soon as the page is hidden
export const PageStyles = () => {
  useEffect(() => {
    const styleElement = document.createElement("style");
    styleElement.textContent = `
      body {
        cursor: url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAZklEQVR4AWIAgn/uBT6A9uoAAwAQiIJo97/0Rgy0ANoJH8MPeEgtqwPQEACqCoQHAKECQKgAECoAhAoAoQJAqAAQxh1oPQfcW3kJpxHtL1AAHAwEwwdYiH8BIEgBTBRAAAEEEEAAG7mRt30hEhoLAAAAAElFTkSuQmCC") 2 1, auto;
      }
      a, button {
        cursor: url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgAgMAAAAOFJJnAAAACVBMVEVHcEwAAAD///8W1S+BAAAAAXRSTlMAQObYZgAAAEdJREFUeAFjoAVghTGkHIhghMAYmQEwxlIYYxlYlSiQMQEsELUKyli1ahWYwQZjMGIwGLKQGA4QA1EYEP0rGVAZrKGhSF4BAHw/HsVwshytAAAAAElFTkSuQmCC") 16 12, auto;
      }
      main {
        font-family: ${ComicNeue.style.fontFamily}, var(--font-sans);
        font-weight: 700;
        font-size: 1em;
        text-align: center;
      }
      main :is(em, i, cite, dfn, var, address, .italic) {
        font-family: inherit;
        font-style: normal;
      }
      main iframe + p em,
      main img + em {
        display: block;
        text-align: center;
        font-size: 0.95em;
        font-weight: 700;
      }
    `;

    document.head.appendChild(styleElement);
    return () => styleElement.remove();
  }, []);

  return null;
};
