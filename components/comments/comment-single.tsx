import Link from "next/link";
import Markdown from "react-markdown";
import rehypeExternalLinks from "rehype-external-links";
import remarkGfm from "remark-gfm";
import remarkSmartypants from "remark-smartypants";

import { RelativeTime } from "@/components/relative-time";
import type { CommentUser, CommentWithUser } from "@/lib/data/comments";
import { cn } from "@/lib/utils";

import { CommentActions } from "./comment-actions";
import { CommentAvatar } from "./comment-avatar";

const CommentSingle = ({
  comment,
  currentUser,
}: {
  comment: CommentWithUser;
  currentUser: CommentUser | null;
}) => {
  const divId = `comment-${comment.id.substring(0, 8)}`;

  return (
    <article className="group flex scroll-mt-8 gap-3" id={divId}>
      <CommentAvatar name={comment.user.name} image={comment.user.image} className="mt-px" />

      <div className="min-w-0 flex-1">
        <header className="flex items-baseline gap-2">
          <a
            href={`https://github.com/${comment.user.name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate font-medium"
          >
            {comment.user.name}
          </a>
          <Link
            href={`#${divId}`}
            className="shrink-0 text-sm whitespace-nowrap text-muted-foreground transition-colors duration-120 ease-out hover:text-foreground"
          >
            <RelativeTime date={comment.createdAt} />
          </Link>
        </header>

        <div
          className={cn(
            "mt-0.5 break-words",
            "[&_p]:my-3 [&_p]:first:mt-0 [&_p]:last:mb-0",
            "[&_a]:underline [&_a]:decoration-underline [&_a]:decoration-1 [&_a]:underline-offset-2 [&_a]:transition-[text-decoration-color] [&_a]:duration-120 [&_a]:hover:decoration-current",
            "[&_code]:rounded-xs [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.925em]",
            "[&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
            "group-has-data-[intent=edit]:hidden", // Hides the rendered comment when its own edit form is active
          )}
        >
          <Markdown
            remarkPlugins={[remarkGfm, remarkSmartypants]}
            rehypePlugins={[
              [rehypeExternalLinks, { target: "_blank", rel: "noopener noreferrer nofollow" }],
            ]}
            allowedElements={["p", "a", "em", "strong", "code", "pre", "blockquote", "del"]}
          >
            {comment.content}
          </Markdown>
        </div>

        <CommentActions comment={comment} currentUser={currentUser} />
      </div>
    </article>
  );
};

export { CommentSingle };
