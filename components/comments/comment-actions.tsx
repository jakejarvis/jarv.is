"use client";

import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";
import type { CommentUser, CommentWithUser } from "@/lib/data/comments";
import { deleteComment } from "@/lib/server/comments";
import { cn } from "@/lib/utils";

import { EditCommentForm, ReplyForm } from "./comment-form";

const actionClassName = cn(
  "rounded-sm text-muted-foreground transition-colors duration-120 ease-out hover:text-foreground",
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
  "disabled:pointer-events-none disabled:opacity-50 aria-expanded:text-foreground",
);

type ActionMode =
  | { type: "idle" }
  | { type: "replying" }
  | { type: "editing" }
  | { type: "confirming-delete" }
  | { type: "deleting" };

const CommentActions = ({
  comment,
  currentUser,
}: {
  comment: CommentWithUser;
  currentUser: CommentUser | null;
}) => {
  const [mode, setMode] = useState<ActionMode>({ type: "idle" });

  if (!currentUser) return null;

  const handleDelete = async () => {
    setMode({ type: "deleting" });

    try {
      await deleteComment(comment.id);
      toast.add({
        title: "Comment deleted",
        type: "success",
      });
      setMode({ type: "idle" });
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.add({
        title: "Unable to delete comment. Check your connection and try again.",
        type: "error",
        timeout: 0,
      });
      setMode({ type: "idle" });
    }
  };

  const isDeleting = mode.type === "deleting";

  return (
    <div className="mt-1.5">
      {mode.type === "editing" ? (
        <div className="mt-2.5">
          <EditCommentForm
            slug={comment.pageSlug}
            commentId={comment.id}
            initialContent={comment.content}
            onCancel={() => setMode({ type: "idle" })}
            onSuccess={() => setMode({ type: "idle" })}
          />
        </div>
      ) : (
        <div className="flex gap-3 text-sm">
          <button
            type="button"
            aria-expanded={mode.type === "replying"}
            onClick={() =>
              setMode(mode.type === "replying" ? { type: "idle" } : { type: "replying" })
            }
            className={actionClassName}
          >
            Reply
          </button>

          {currentUser.id === comment.user.id && (
            <>
              <button
                type="button"
                onClick={() => setMode({ type: "editing" })}
                className={actionClassName}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMode({ type: "confirming-delete" })}
                disabled={isDeleting}
                className={actionClassName}
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </>
          )}
        </div>
      )}

      {mode.type === "replying" && (
        <div className="mt-3">
          <ReplyForm
            slug={comment.pageSlug}
            parentId={comment.id}
            currentUser={currentUser}
            onCancel={() => setMode({ type: "idle" })}
            onSuccess={() => setMode({ type: "idle" })}
          />
        </div>
      )}

      <AlertDialog
        open={mode.type === "confirming-delete"}
        onOpenChange={(open) => !open && setMode({ type: "idle" })}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete comment?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Delete comment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export { CommentActions };
