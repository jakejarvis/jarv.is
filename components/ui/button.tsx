"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";

import { cva, type VariantProps } from "@/lib/utils";

// Adapted from Jarvis UI's button (https://ui.jarv.is). Filled variants are raised: a sheen (a background image) over
// the fill, under a hairline-and-drop shadow; on hover and press a tint joins the sheen in the image layer, so it
// works over any fill. Ghost and outline fill with the tint itself
const raisedSurface = [
  "bg-(--button-surface) bg-(image:--gloss) shadow-button forced-colors:border",
  "hover:not-data-disabled:bg-[image:linear-gradient(var(--hover),var(--hover)),var(--gloss)]",
  "active:not-data-disabled:bg-[image:linear-gradient(var(--pressed),var(--pressed)),var(--gloss)]",
  "data-popup-open:aria-expanded:bg-[image:linear-gradient(var(--pressed),var(--pressed)),var(--gloss)]",
];

const buttonVariants = cva({
  base: "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap tabular-nums select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-busy:cursor-wait aria-invalid:inset-ring aria-invalid:inset-ring-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-busy:data-disabled:cursor-wait [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      default: [
        "bg-(--button-primary) bg-(image:--gloss-strong) text-(--button-primary-foreground) shadow-button-primary text-shadow-raised forced-colors:border data-disabled:opacity-40 [&_svg]:drop-shadow-raised",
        "hover:not-data-disabled:bg-[image:linear-gradient(var(--primary-hover),var(--primary-hover)),var(--gloss-strong)]",
        "active:not-data-disabled:bg-[image:linear-gradient(var(--primary-pressed),var(--primary-pressed)),var(--gloss-strong)]",
      ],
      secondary: [raisedSurface, "text-foreground"],
      destructive: [raisedSurface, "text-destructive"],
      outline:
        "inset-ring inset-ring-border transition-[background-color,color] duration-85 ease-out hover:not-data-disabled:bg-hover active:not-data-disabled:bg-pressed data-popup-open:aria-expanded:bg-pressed forced-colors:border",
      ghost:
        "transition-[background-color,color] duration-85 ease-out hover:not-data-disabled:bg-hover active:not-data-disabled:bg-pressed data-popup-open:aria-expanded:bg-pressed",
      link: "h-auto! rounded-xs px-0! link-subtle",
    },
    size: {
      // Jarvis UI's scale: 20, 24, 28 and 32px tall, with the two smallest a step less round
      xs: "h-5 gap-1 rounded-sm px-1.5 text-xs [&_svg:not([class*='size-'])]:size-3",
      sm: "h-6 rounded-sm px-[9px] [&_svg:not([class*='size-'])]:size-3.5",
      default: "h-7 px-[11px]",
      lg: "h-8 px-[15px]",
      "icon-xs": "size-5 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
      "icon-sm": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
      icon: "size-7",
      "icon-lg": "size-8",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

const Button = ({
  className,
  variant = "default",
  size = "default",
  ...rest
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={buttonVariants({ variant, size, className })}
      {...rest}
    />
  );
};

export { Button, buttonVariants };
