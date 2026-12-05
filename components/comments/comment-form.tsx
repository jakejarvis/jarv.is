"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import type { CommentUser } from "@/lib/data/comments";
import { createComment, updateComment } from "@/lib/server/comments";

import { CommentAvatar } from "./comment-avatar";

// Local form state shared by the create/reply/edit forms
const useCommentFormState = (initialContent: string = "") => {
  const [content, setContent] = useState(initialContent);
  const [isPending, startTransition] = useTransition();

  return { content, setContent, isPending, startTransition };
};

// Shared textarea component
const CommentTextarea = ({
  content,
  setContent,
  isPending,
  placeholder,
  ariaLabel,
}: {
  content: string;
  setContent: (value: string) => void;
  isPending: boolean;
  placeholder: string;
  ariaLabel: string;
}) => (
  <Textarea
    value={content}
    onChange={(e) => setContent(e.target.value)}
    placeholder={placeholder}
    aria-label={ariaLabel}
    // the size comments are shown at, from the same height they started at
    className="min-h-[calc(4lh+--spacing(5))] text-md"
    disabled={isPending}
  />
);

// Current user's avatar
const CurrentUserAvatar = ({ user }: { user: CommentUser }) => (
  <CommentAvatar name={user.name} image={user.image} className="mt-1.5" />
);

// Submit button with pending state
const SubmitButton = ({
  isPending,
  disabled,
  pendingLabel,
  children,
}: {
  isPending: boolean;
  disabled?: boolean;
  pendingLabel: string;
  children: React.ReactNode;
}) => (
  <Button
    type="submit"
    size="sm"
    disabled={isPending || disabled}
    // keeps focus on the button while the comment sends (and after, when the emptied form disables it again)
    focusableWhenDisabled
    aria-busy={isPending || undefined}
  >
    {isPending ? (
      <>
        <Spinner />
        {pendingLabel}
      </>
    ) : (
      children
    )}
  </Button>
);

// each example's markdown, and what it turns into
const markdownExamples: Array<{ syntax: string; result: React.ReactNode }> = [
  { syntax: "**bold**", result: <strong className="font-semibold">bold</strong> },
  { syntax: "_italic_", result: <em>italic</em> },
  { syntax: "~~strikethrough~~", result: <s>strikethrough</s> },
  {
    syntax: "`code`",
    result: <code className="rounded-xs bg-muted px-1 py-0.5 font-mono text-[0.9em]">code</code>,
  },
  { syntax: "[link](https://…)", result: <span className="link-subtle">link</span> },
];

// Markdown help popover (only shown for new comments)
const MarkdownHelp = () => (
  <div className="text-sm text-muted-foreground">
    <span className="max-md:hidden">Basic&nbsp;</span>
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="rounded-xs link-subtle outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-expanded:text-foreground"
          >
            <span>Markdown</span>
            <span className="max-md:hidden">&nbsp;syntax</span>
          </button>
        }
      />
      {/* opens upward, clear of the dock along the bottom of the screen */}
      <PopoverContent side="top" align="start" sideOffset={6} className="w-64">
        <PopoverHeader>
          <PopoverTitle>Markdown</PopoverTitle>
          <PopoverDescription>Comments support basic formatting.</PopoverDescription>
        </PopoverHeader>

        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2">
          {markdownExamples.map(({ syntax, result }) => (
            <div key={syntax} className="contents">
              <dt className="font-mono text-xs text-muted-foreground">{syntax}</dt>
              <dd>{result}</dd>
            </div>
          ))}
        </dl>

        <a
          href="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
          target="_blank"
          rel="noopener noreferrer"
          className="self-start rounded-xs text-muted-foreground link-subtle hover:text-foreground"
        >
          Learn more
        </a>
      </PopoverContent>
    </Popover>
    <span>&nbsp;is supported</span>
    <span className="max-md:hidden">&nbsp;here</span>
    <span>.</span>
  </div>
);

// New comment form - for creating top-level comments
const NewCommentForm = ({ slug, currentUser }: { slug: string; currentUser: CommentUser }) => {
  const { content, setContent, isPending, startTransition } = useCommentFormState();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.add({ title: "Write a comment before posting.", type: "error", timeout: 0 });
      return;
    }

    startTransition(async () => {
      try {
        await createComment({ content, pageSlug: slug });
        toast.add({ title: "Comment posted", type: "success" });
        setContent("");
      } catch (error) {
        console.error("Error submitting comment:", error);
        toast.add({
          title: "Unable to post comment. Check your connection and try again.",
          type: "error",
          timeout: 0,
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} data-intent="create">
      <div className="flex gap-3">
        <CurrentUserAvatar user={currentUser} />

        <div className="min-w-0 flex-1 space-y-2.5">
          <CommentTextarea
            content={content}
            setContent={setContent}
            isPending={isPending}
            placeholder="Write your thoughts…"
            ariaLabel="Write a comment"
          />

          <div className="flex items-center justify-between gap-4">
            <MarkdownHelp />

            <SubmitButton isPending={isPending} disabled={!content.trim()} pendingLabel="Posting…">
              Comment
            </SubmitButton>
          </div>
        </div>
      </div>
    </form>
  );
};

// Reply form - for replying to existing comments
const ReplyForm = ({
  slug,
  parentId,
  currentUser,
  onCancel,
  onSuccess,
}: {
  slug: string;
  parentId: string;
  currentUser: CommentUser;
  onCancel: () => void;
  onSuccess?: () => void;
}) => {
  const { content, setContent, isPending, startTransition } = useCommentFormState();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.add({ title: "Write a comment before posting.", type: "error", timeout: 0 });
      return;
    }

    startTransition(async () => {
      try {
        await createComment({ content, parentId, pageSlug: slug });
        toast.add({ title: "Comment posted", type: "success" });
        setContent("");
        onSuccess?.();
      } catch (error) {
        console.error("Error submitting comment:", error);
        toast.add({
          title: "Unable to post comment. Check your connection and try again.",
          type: "error",
          timeout: 0,
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} data-intent="create">
      <div className="flex gap-3">
        <CurrentUserAvatar user={currentUser} />

        <div className="min-w-0 flex-1 space-y-2.5">
          <CommentTextarea
            content={content}
            setContent={setContent}
            isPending={isPending}
            placeholder="Reply to this comment…"
            ariaLabel="Write a reply"
          />

          <div className="flex justify-end gap-1.5">
            <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
              Cancel
            </Button>

            <SubmitButton isPending={isPending} disabled={!content.trim()} pendingLabel="Posting…">
              Reply
            </SubmitButton>
          </div>
        </div>
      </div>
    </form>
  );
};

// Edit comment form - for editing existing comments
const EditCommentForm = ({
  slug,
  commentId,
  initialContent,
  onCancel,
  onSuccess,
}: {
  slug: string;
  commentId: string;
  initialContent: string;
  onCancel: () => void;
  onSuccess?: () => void;
}) => {
  const { content, setContent, isPending, startTransition } = useCommentFormState(initialContent);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.add({ title: "Write a comment before posting.", type: "error", timeout: 0 });
      return;
    }

    startTransition(async () => {
      try {
        await updateComment(commentId, content);
        toast.add({ title: "Comment updated", type: "success" });
        onSuccess?.();
      } catch (error) {
        console.error("Error updating comment:", error);
        toast.add({
          title: "Unable to update comment. Check your connection and try again.",
          type: "error",
          timeout: 0,
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} data-intent="edit" data-slug={slug}>
      <div className="min-w-0 flex-1 space-y-2.5">
        <CommentTextarea
          content={content}
          setContent={setContent}
          isPending={isPending}
          placeholder="Edit your comment…"
          ariaLabel="Edit your comment"
        />

        <div className="flex justify-end gap-1.5">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>

          <SubmitButton isPending={isPending} disabled={!content.trim()} pendingLabel="Saving…">
            Save
          </SubmitButton>
        </div>
      </div>
    </form>
  );
};

export { NewCommentForm, ReplyForm, EditCommentForm };
