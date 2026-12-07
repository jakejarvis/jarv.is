// Formatting shared by the server and the browser, so both agree on the site's locale; a fixed fallback keeps the two
// from formatting differently (and failing hydration) when the locale isn't configured

/** The site's locale, for every Intl formatter. */
export const locale = process.env.NEXT_PUBLIC_SITE_LOCALE || "en-US";

const numberFormat = new Intl.NumberFormat(locale);

/** 12,345 */
export const formatNumber = (value: number): string => numberFormat.format(value);

/** "view" for one, "views" otherwise; pass the plural when it isn't the singular plus an s. */
export const pluralize = (count: number, singular: string, plural = `${singular}s`): string =>
  count === 1 ? singular : plural;

/** "1 view", "12,345 views" */
export const formatCount = (count: number, singular: string, plural?: string): string =>
  `${formatNumber(count)} ${pluralize(count, singular, plural)}`;
