"use client";

import { useState } from "react";

import {
  createTooltipHandle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipViewport,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Hover this long before a label shows; once one shows, it follows the pointer between icons at once */
const TOOLTIP_DELAY_MS = 250;

type ContactTip = { label: string; handle: string };

type ContactLink = ContactTip & {
  href: string;
  /** Rendered by the caller, so the icons stay out of the client bundle */
  icon: React.ReactNode;
  external?: boolean;
};

/**
 * Email and social profiles as a row of icon links. One tooltip, shared by every icon, names the
 * service and handle and glides between icons as the pointer moves along the row.
 */
const ContactLinks = ({
  links,
  className,
}: {
  links: readonly ContactLink[];
  className?: string;
}) => {
  const [tooltip] = useState(() => createTooltipHandle<ContactTip>());

  return (
    <nav aria-label="Contact" className={cn("flex items-center", className)}>
      {links.map(({ label, handle, href, icon, external }) => (
        <TooltipTrigger
          key={label}
          handle={tooltip}
          payload={{ label, handle }}
          delay={TOOLTIP_DELAY_MS}
          render={
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={`me${external ? " noopener noreferrer" : ""}`}
              aria-label={label}
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground",
                "transition-[color,scale] duration-100 ease-out hover:text-foreground active:scale-[0.92]",
                "focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-foreground",
              )}
            />
          }
        >
          {icon}
        </TooltipTrigger>
      ))}

      <Tooltip handle={tooltip}>
        {({ payload }) => (
          <TooltipContent>
            <TooltipViewport>
              {payload && (
                <>
                  <span>{payload.label}</span>
                  <span className="font-normal text-muted-foreground">{payload.handle}</span>
                </>
              )}
            </TooltipViewport>
          </TooltipContent>
        )}
      </Tooltip>
    </nav>
  );
};

export { ContactLinks, type ContactLink };
