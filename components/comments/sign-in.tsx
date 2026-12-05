"use client";

import { useState } from "react";

import { GitHubIcon } from "@/components/icons";
import { toast } from "@/components/ui/toast";
import { signIn } from "@/lib/auth-client";

const SignIn = ({ callbackPath }: { callbackPath?: string }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);

    try {
      await signIn.social({
        provider: "github",
        callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}${callbackPath ? callbackPath : "/"}`,
      });
    } catch (error) {
      console.error("Error signing in:", error);
      toast.add({
        title: "Unable to sign in with GitHub. Try again in a moment.",
        type: "error",
        timeout: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={isLoading}
      aria-busy={isLoading}
      className="rounded-sm text-foreground link-subtle outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-wait"
    >
      <GitHubIcon className="mr-1.5 inline size-[1em] align-[-0.125em]" />
      {isLoading ? "Signing in…" : "Sign in with GitHub"}
    </button>
  );
};

export { SignIn };
