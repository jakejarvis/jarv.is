"use client";

import { useId, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";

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

const EMPTY_COMMENT_ERROR = "Write a comment before posting.";

// Local form state shared by the create/reply/edit forms
const useCommentFormState = (initialContent: string = "") => {
  const [content, setContentState] = useState(initialContent);
  const [fieldError, setFieldError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const setContent = (value: string) => {
    setContentState(value);
    setFieldError(undefined);
  };

  /**
   * Checks the comment on submit: an empty one marks the field invalid, shows why beneath it and moves focus there,
   * so the message is in place before the field announces it. Returns whether the form can post.
   */
  const validate = () => {
    if (content.trim()) return true;

    flushSync(() => setFieldError(EMPTY_COMMENT_ERROR));
    textareaRef.current?.focus();
    return false;
  };

  return { content, setContent, fieldError, validate, textareaRef, isPending, startTransition };
};

// Shared textarea component, with its validation message beneath it
const CommentTextarea = ({
  content,
  setContent,
  error,
  textareaRef,
  isPending,
  placeholder,
  ariaLabel,
}: {
  content: string;
  setContent: (value: string) => void;
  error?: string;
  textareaRef: React.Ref<HTMLTextAreaElement>;
  isPending: boolean;
  placeholder: string;
  ariaLabel: string;
}) => {
  const errorId = useId();

  return (
    <>
      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        // the size comments are shown at, from the same height they started at
        className="min-h-[calc(4lh+--spacing(5))] text-md"
        disabled={isPending}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
};

// Current user's avatar
const CurrentUserAvatar = ({ user }: { user: CommentUser }) => (
  <CommentAvatar name={user.name} image={user.image} size="lg" />
);

// Submit button with pending state
const SubmitButton = ({
  isPending,
  pendingLabel,
  children,
}: {
  isPending: boolean;
  pendingLabel: string;
  children: React.ReactNode;
}) => (
  <Button
    type="submit"
    disabled={isPending}
    // keeps focus on the button while the comment sends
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
  const { content, setContent, fieldError, validate, textareaRef, isPending, startTransition } =
    useCommentFormState();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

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
            error={fieldError}
            textareaRef={textareaRef}
            isPending={isPending}
            placeholder="Write your thoughts…"
            ariaLabel="Write a comment"
          />

          <div className="flex items-center justify-between gap-4">
            <MarkdownHelp />

            <SubmitButton isPending={isPending} pendingLabel="Posting…">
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
  const { content, setContent, fieldError, validate, textareaRef, isPending, startTransition } =
    useCommentFormState();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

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
            error={fieldError}
            textareaRef={textareaRef}
            isPending={isPending}
            placeholder="Reply to this comment…"
            ariaLabel="Write a reply"
          />

          <div className="flex justify-end gap-1.5">
            <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
              Cancel
            </Button>

            <SubmitButton isPending={isPending} pendingLabel="Posting…">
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
  const { content, setContent, fieldError, validate, textareaRef, isPending, startTransition } =
    useCommentFormState(initialContent);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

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
          error={fieldError}
          textareaRef={textareaRef}
          isPending={isPending}
          placeholder="Edit your comment…"
          ariaLabel="Edit your comment"
        />

        <div className="flex justify-end gap-1.5">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>

          <SubmitButton isPending={isPending} pendingLabel="Saving…">
            Save
          </SubmitButton>
        </div>
      </div>
    </form>
  );
};

export { NewCommentForm, ReplyForm, EditCommentForm };
