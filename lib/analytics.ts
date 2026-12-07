import { track } from "@vercel/analytics";

type EventProperties = Record<string, string | number | boolean | null>;

/** Keeps every event's properties to values Vercel Web Analytics accepts */
type EventMap<T extends Record<string, EventProperties | undefined>> = T;

/**
 * Every custom event the site sends, with its properties. Vercel already records the page, referrer, country and
 * device with each one, and nothing here may identify a reader (see the privacy page)
 */
type AnalyticsEvents = EventMap<{
  Share: { method: "share-sheet" | "copy-link"; outcome: "completed" | "cancelled" | "failed" };
  "Theme Toggle": { to: "light" | "dark" };
  "Copy Code": { language: string };
  "Sign In": undefined;
  Comment: { reply: boolean };
}>;

type AnalyticsEventName = keyof AnalyticsEvents;

/** An event and its properties as one serializable value, for a server component to hand a client component */
type AnalyticsEvent = {
  [Name in AnalyticsEventName]: AnalyticsEvents[Name] extends undefined
    ? { name: Name; properties?: undefined }
    : { name: Name; properties: AnalyticsEvents[Name] };
}[AnalyticsEventName];

type EventArgs<Name extends AnalyticsEventName> = AnalyticsEvents[Name] extends undefined
  ? []
  : [properties: AnalyticsEvents[Name]];

/** Sends a custom event from the browser */
const trackEvent = <Name extends AnalyticsEventName>(
  name: Name,
  ...[properties]: EventArgs<Name>
) => {
  track(name, properties);
};

/** Sends an event handed over as a value, such as by a server component */
const trackAnalyticsEvent = ({ name, properties }: AnalyticsEvent) => {
  track(name, properties);
};

export { trackAnalyticsEvent, trackEvent };
export type { AnalyticsEvent, AnalyticsEventName, AnalyticsEvents, EventArgs };
