"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearAuthed, getCurrentUser } from "@/lib/auth";
import { AssigneeAvatar } from "./Assignee";

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[14px] font-semibold tracking-tight text-neutral-900"
        >
          <span className="relative inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-[7px] bg-gradient-to-br from-neutral-900 to-neutral-700 text-[12px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.08)]">
            B
          </span>
          <span>Bandaid</span>
          <span className="ml-0.5 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
            Kanban
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {user ? (
            <span className="inline-flex h-8 items-center gap-2 rounded-md border border-neutral-200 bg-white px-2 text-[12px] font-medium text-neutral-700">
              <AssigneeAvatar name={user} size="xs" />
              {user}
            </span>
          ) : null}
          <button
            onClick={() => {
              clearAuthed();
              router.refresh();
              window.location.reload();
            }}
            className="inline-flex h-8 items-center rounded-md border border-transparent px-2.5 text-xs font-medium text-neutral-600 transition hover:border-neutral-200 hover:bg-white hover:text-neutral-900"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
