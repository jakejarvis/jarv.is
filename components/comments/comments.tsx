import { IconMessages } from "@tabler/icons-react";
import { io } from "next/cache";
import { headers } from "next/headers";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { auth } from "@/lib/auth";
import { type CommentUser, type CommentWithUser, getComments } from "@/lib/data/comments";

import { NewCommentForm } from "./comment-form";
import { CommentThread } from "./comment-thread";
import { SignIn } from "./sign-in";

const Comments = async ({ slug }: { slug: string }) => {
  const requestHeaders = await headers();

  // Better Auth checks session expiry with Date.now(). With partialPrefetching, headers() resolves
  // during prefetch prerenders, so io() is what keeps that clock read (and the comments query) out
  // of every prerender.
  await io();

  // independent queries -- run them in parallel
  const [session, comments] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    getComments(slug),
  ]);

  // only pass the public fields down to client components
  const currentUser: CommentUser | null = session
    ? { id: session.user.id, name: session.user.name, image: session.user.image ?? null }
    : null;

  const commentsByParentId = comments.reduce(
    (acc, comment) => {
      const parentId = comment.parentId || "root";
      if (!acc[parentId]) {
        acc[parentId] = [];
      }
      acc[parentId].push(comment);
      return acc;
    },
    {} as Record<string, CommentWithUser[]>,
  );

  const rootComments = commentsByParentId.root || [];
  const callbackPath = `/${slug}#comments`;

  return (
    <>
      {currentUser ? (
        <NewCommentForm slug={slug} currentUser={currentUser} />
      ) : (
        // stands where the comment box would be, on the same surface; with no comments yet, the empty state below
        // offers sign-in instead
        rootComments.length > 0 && (
          <div className="flex flex-col items-center gap-2.5 rounded-md bg-card p-3.5 text-center shadow-input sm:flex-row sm:justify-between sm:gap-4 sm:py-2.5 sm:pr-2.5 sm:pl-3.5 sm:text-left">
            <p className="text-muted-foreground">Sign in to join the discussion.</p>
            <SignIn callbackPath={callbackPath} />
          </div>
        )
      )}

      {rootComments.length > 0 ? (
        <div className="mt-8 flex flex-col gap-7">
          {rootComments.map((comment: CommentWithUser) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              replies={commentsByParentId[comment.id] || []}
              allComments={commentsByParentId}
              currentUser={currentUser}
            />
          ))}
        </div>
      ) : (
        <Empty className={currentUser ? "mt-4 py-7" : "py-7"}>
          <EmptyHeader>
            <EmptyMedia>
              <IconMessages stroke={1.5} />
            </EmptyMedia>
            <EmptyTitle>No comments yet</EmptyTitle>
            <EmptyDescription>Be the first to share your thoughts.</EmptyDescription>
          </EmptyHeader>
          {!currentUser && (
            <EmptyContent>
              <SignIn callbackPath={callbackPath} />
            </EmptyContent>
          )}
        </Empty>
      )}
    </>
  );
};

export { Comments };
