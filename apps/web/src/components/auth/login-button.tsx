"use client";

import { authClient } from "@guild0/auth/client";
import { Button } from "@guild0/ui/components/button";
import { useState } from "react";

const genericErrorMessage = "Something went wrong. Please try again.";

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    error.message.trim().length > 0
  ) {
    return error.message;
  }

  return genericErrorMessage;
}

export function LoginButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    setError(null);
    setLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: "discord",
        callbackURL: "/guilds",
      });

      if (result.error) {
        setLoading(false);
        setError(getErrorMessage(result.error));
      }
    } catch {
      setLoading(false);
      setError(genericErrorMessage);
    }
  }

  return (
    <div className="space-y-2">
      <Button onClick={handleLogin} disabled={loading} className="w-full">
        {loading ? "Redirecting..." : "Continue with Discord"}
      </Button>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
