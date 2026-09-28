"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ChevronDown,
  LogOut,
  User as UserIcon,
} from "lucide-react";

import { SocketStatus } from "@/components/chat/SocketStatus";
import type { User } from "@/types/auth";

interface ChatHeaderProps {
  user: User;
  onLogout: () => void;
}

export function ChatHeader({
  user,
  onLogout,
}: ChatHeaderProps) {
  const [open, setOpen] = useState(false);

  const dropdownRef =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleOutsideClick = (
      event: MouseEvent,
    ) => {
      const target = event.target as Node;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, [open]);

  const displayName =
    user.profile?.displayName ??
    user.username;

  const avatarUrl =
    user.profile?.avatarUrl;

  const initial = displayName
    .charAt(0)
    .toUpperCase();

  return (
    <header className="relative flex h-16 items-center justify-between border-b px-6">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          CR
        </div>

        <div>
          <h1 className="text-lg font-semibold">
            Chat Room
          </h1>

          <p className="text-xs text-muted-foreground">
            Messaging
          </p>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <SocketStatus />

        {/* Profile */}
        <div
          ref={dropdownRef}
          className="relative"
        >
          <button
            type="button"
            onClick={() =>
              setOpen((value) => !value)
            }
            className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-muted"
            aria-expanded={open}
            aria-haspopup="menu"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="size-9 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                {initial}
              </div>
            )}

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-medium">
                {displayName}
              </p>

              <p className="max-w-32 truncate text-xs text-muted-foreground">
                @{user.username}
              </p>
            </div>

            <ChevronDown
              className={[
                "size-4 text-muted-foreground transition-transform",
                open ? "rotate-180" : "",
              ].join(" ")}
            />
          </button>

          {open && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border bg-background p-1 shadow-lg"
            >
              {/* User information */}
              <div className="flex items-center gap-3 border-b px-3 py-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="size-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                    {initial}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {displayName}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    @{user.username}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Profile */}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                <UserIcon className="size-4" />
                <span>Profile</span>
              </button>

              {/* Logout */}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-destructive hover:bg-muted"
              >
                <LogOut className="size-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}