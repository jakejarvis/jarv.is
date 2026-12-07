"use client";

import { IconEdit, IconMessageReply, IconTrash } from "@tabler/icons-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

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
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import type { CommentUser, CommentWithUser } from "@/lib/data/comments";
import { deleteComment } from "@/lib/server/comments";
import { cn } from "@/lib/utils";

import { EditCommentForm, ReplyForm } from "./comment-form";

const actionClassName = cn(
  "inline-flex items-center gap-1 rounded-xs text-muted-foreground transition-colors duration-120 ease-out hover:text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0",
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
  const rootRef = useRef<HTMLDivElement>(null);
  const replyButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const deletedRef = useRef(false);

  if (!currentUser) return null;

  // A form takes focus as it opens, with the caret after any text already in it
  const openForm = (type: "replying" | "editing") => {
    flushSync(() => setMode({ type }));
    const textarea = rootRef.current?.querySelector("textarea");
    textarea?.focus();
    textarea?.setSelectionRange(textarea.value.length, textarea.value.length);
  };

  // Closing a form unmounts whatever had focus inside it, so focus goes back to the button that opened it
  const closeForm = (trigger: React.RefObject<HTMLButtonElement | null>) => {
    const focused = document.activeElement;
    const hadFocus = focused === document.body || rootRef.current?.contains(focused);
    flushSync(() => setMode({ type: "idle" }));
    if (hadFocus) trigger.current?.focus();
  };

  const handleDelete = async () => {
    setMode({ type: "deleting" });

    try {
      await deleteComment(comment.id);
      deletedRef.current = true;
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
      // The dialog stays open, so trying again is one press away
      setMode({ type: "confirming-delete" });
    }
  };

  const isDeleting = mode.type === "deleting";

  return (
    <div ref={rootRef} className="mt-1.5">
      {mode.type === "editing" ? (
        <div className="mt-2.5">
          <EditCommentForm
            slug={comment.pageSlug}
            commentId={comment.id}
            initialContent={comment.content}
            onCancel={() => closeForm(editButtonRef)}
            onSuccess={() => closeForm(editButtonRef)}
          />
        </div>
      ) : (
        <div className="flex gap-3 text-sm">
          <button
            ref={replyButtonRef}
            type="button"
            aria-expanded={mode.type === "replying"}
            onClick={() =>
              mode.type === "replying" ? setMode({ type: "idle" }) : openForm("replying")
            }
            className={actionClassName}
          >
            <IconMessageReply stroke={1.5} aria-hidden="true" />
            Reply
          </button>

          {currentUser.id === comment.user.id && (
            <>
              <button
                ref={editButtonRef}
                type="button"
                onClick={() => openForm("editing")}
                className={actionClassName}
              >
                <IconEdit stroke={1.5} aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMode({ type: "confirming-delete" })}
                className={actionClassName}
              >
                <IconTrash stroke={1.5} aria-hidden="true" />
                Delete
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
            onCancel={() => closeForm(replyButtonRef)}
            onSuccess={() => closeForm(replyButtonRef)}
          />
        </div>
      )}

      <AlertDialog
        open={mode.type === "confirming-delete" || isDeleting}
        onOpenChange={(open) => !open && setMode({ type: "idle" })}
      >
        {/* A deleted comment takes its delete button with it, so focus lands on the comments heading instead */}
        <AlertDialogContent
          finalFocus={() =>
            deletedRef.current ? document.getElementById("comments-heading") : true
          }
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete comment?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            {/* Returning the promise keeps the button pending, and the dialog open, until the delete finishes */}
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              {isDeleting ? (
                <>
                  <Spinner />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export { CommentActions };
