import { io } from "next/cache";
import { headers } from "next/headers";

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

  return (
    <>
      {currentUser ? (
        <NewCommentForm slug={slug} currentUser={currentUser} />
      ) : (
        <p className="text-muted-foreground">
          <SignIn callbackPath={`/${slug}#comments`} /> to join the discussion.
        </p>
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
        <p className="mt-6 text-muted-foreground">No comments yet.</p>
      )}
    </>
  );
};

export { Comments };
