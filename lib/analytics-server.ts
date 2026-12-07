import "server-only";
import { track } from "@vercel/analytics/server";
import { headers } from "next/headers";
import { after } from "next/server";

import type { AnalyticsEventName, EventArgs } from "@/lib/analytics";

/** Sends a custom event from a server action once its response is out, so a slow or failed send never holds it up */
const trackServerEvent = async <Name extends AnalyticsEventName>(
  name: Name,
  ...[properties]: EventArgs<Name>
) => {
  const requestHeaders = await headers();
  after(() => track(name, properties, { headers: requestHeaders }));
};

export { trackServerEvent };
