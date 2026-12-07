import { getImageProps } from "next/image";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type CommentAvatarProps = {
  name: string;
  image?: string | null;
  /** `lg` is for the signed-in user beside a comment box; comments themselves stay `default`. */
  size?: "default" | "lg";
  className?: string;
};

const pixels = { default: 24, lg: 32 } as const;

const CommentAvatar = ({ name, image, size = "default", className }: CommentAvatarProps) => (
  <Avatar className={cn("shrink-0", size === "lg" ? "size-8" : "size-6", className)}>
    {image && (
      <AvatarImage
        {...getImageProps({
          src: image,
          alt: "", // Decorative: the name link beside it already identifies the commenter
          width: pixels[size],
          height: pixels[size],
        }).props}
        width={undefined}
        height={undefined}
      />
    )}
    <AvatarFallback className={size === "lg" ? "text-sm" : "text-xs"}>
      {name.charAt(0).toUpperCase()}
    </AvatarFallback>
  </Avatar>
);

export { CommentAvatar };
