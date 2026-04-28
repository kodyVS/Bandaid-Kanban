"use client";

import { useEffect, useState } from "react";
import { isAuthed } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    setState(isAuthed() ? "in" : "out");
  }, []);

  if (state === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
          Loading
        </div>
      </div>
    );
  }

  if (state === "out") {
    return <LoginForm onSuccess={() => setState("in")} />;
  }

  return <>{children}</>;
}
