import type { CommentUser, CommentWithUser } from "@/lib/data/comments";
import { cn } from "@/lib/utils";

import { CommentSingle } from "./comment-single";

/** Maximum nesting depth for comment threads (0-indexed, so 2 = 3 levels deep). */
const MAX_NESTING_LEVEL = 2;

const CommentThread = ({
  comment,
  replies,
  allComments,
  currentUser,
  level = 0,
}: {
  comment: CommentWithUser;
  replies: CommentWithUser[];
  allComments: Record<string, CommentWithUser[]>;
  currentUser: CommentUser | null;
  level?: number;
}) => (
  <div className="flex flex-col gap-5">
    <CommentSingle comment={comment} currentUser={currentUser} />

    {replies.length > 0 && (
      // Replies line up with the parent's text column (avatar + gap)
      <div className={cn("flex flex-col gap-5", level < MAX_NESTING_LEVEL && "pl-9")}>
        {replies.map((reply) => (
          <CommentThread
            key={reply.id}
            comment={reply}
            replies={allComments[reply.id] || []}
            allComments={allComments}
            currentUser={currentUser}
            level={level + 1}
          />
        ))}
      </div>
    )}
  </div>
);

export { CommentThread };
