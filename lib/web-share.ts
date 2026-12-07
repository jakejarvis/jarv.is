/** Whether the browser can open the system share sheet; the Web Share API only exists in secure contexts */
const canWebShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

/**
 * Marks `<html>` with `data-share-supported` where the share sheet is available. It runs in `<head>`
 * before first paint, so the dock's share key shows its own icon without waiting for hydration
 */
const webShareScript = `if(typeof navigator.share==="function")document.documentElement.setAttribute("data-share-supported","")`;

export { canWebShare, webShareScript };
