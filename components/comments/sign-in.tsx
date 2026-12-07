"use client";

import { useState } from "react";

import { GitHubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { trackEvent } from "@/lib/analytics";
import { signIn } from "@/lib/auth-client";

const SignIn = ({ callbackPath }: { callbackPath?: string }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);
    trackEvent("Sign In");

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
    <Button
      variant="secondary"
      onClick={handleSignIn}
      disabled={isLoading}
      // keeps focus on the button while GitHub's sign-in page loads
      focusableWhenDisabled
      aria-busy={isLoading || undefined}
    >
      {isLoading ? <Spinner /> : <GitHubIcon className="size-4" />}
      {isLoading ? "Signing in…" : "Sign in with GitHub"}
    </Button>
  );
};

export { SignIn };
