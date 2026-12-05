import { getImageProps } from "next/image";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type CommentAvatarProps = {
  name: string;
  image?: string | null;
  className?: string;
};

const CommentAvatar = ({ name, image, className }: CommentAvatarProps) => (
  <Avatar className={cn("size-6 shrink-0", className)}>
    {image && (
      <AvatarImage
        {...getImageProps({
          src: image,
          alt: "", // decorative: the name link beside it already identifies the commenter
          width: 24,
          height: 24,
        }).props}
        width={undefined}
        height={undefined}
      />
    )}
    <AvatarFallback className="text-xs">{name.charAt(0).toUpperCase()}</AvatarFallback>
  </Avatar>
);

export { CommentAvatar };
