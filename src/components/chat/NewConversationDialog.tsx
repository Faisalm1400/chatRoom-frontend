"use client";

import {
  useEffect,
  useState,
} from "react";

import { searchUsers } from "@/lib/users-api";
import type { User } from "@/types/auth";

interface NewConversationDialogProps {
  open: boolean;
  currentUserId: string;
  loading?: boolean;
  onClose: () => void;
  onCreate: (userId: string) => Promise<void>;
}

export function NewConversationDialog({
  open,
  currentUserId,
  loading = false,
  onClose,
  onCreate,
}: NewConversationDialogProps) {
  const [query, setQuery] = useState("");

  const [users, setUsers] = useState<User[]>([]);

  const [usersLoading, setUsersLoading] =
    useState(false);

  const [selectedUserId, setSelectedUserId] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const search = query.trim();

    if (!search) {
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setUsersLoading(true);
        setError(null);

        const result = await searchUsers(
          search,
          1,
          20,
        );

        if (controller.signal.aborted) {
          return;
        }

        setUsers(result.users);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "Failed to search users:",
          error,
        );

        setUsers([]);
        setError("Failed to search users");
      } finally {
        if (!controller.signal.aborted) {
          setUsersLoading(false);
        }
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [query, open]);

  if (!open) {
    return null;
  }

  const availableUsers = users.filter(
    (user) => user.id !== currentUserId,
  );

  const handleCreate = async () => {
    if (!selectedUserId || loading) {
      return;
    }

    await onCreate(selectedUserId);

    setSelectedUserId(null);
    setQuery("");
    setUsers([]);
    setError(null);
  };

  const handleClose = () => {
    if (loading) {
      return;
    }

    setSelectedUserId(null);
    setQuery("");
    setUsers([]);
    setError(null);
    setUsersLoading(false);

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg border bg-background shadow-lg">

        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="font-semibold">
            New Conversation
          </h2>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-md px-2 py-1 text-lg text-muted-foreground hover:bg-muted disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Search */}
        <div className="border-b p-3">
          <input
            type="search"
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            placeholder="Search by username or name..."
            disabled={loading}
            autoFocus
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
          />
        </div>

        {/* Users */}
        <div className="max-h-96 min-h-40 overflow-y-auto p-3">
          {!query.trim() ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              Search for a user to start a conversation.
            </p>
          ) : usersLoading ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              Searching...
            </p>
          ) : error ? (
            <p className="p-4 text-center text-sm text-destructive">
              {error}
            </p>
          ) : availableUsers.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No users found.
            </p>
          ) : (
            <div className="space-y-1">
              {availableUsers.map((user) => {
                const name =
                  user.profile?.displayName ??
                  user.username;

                const selected =
                  selectedUserId === user.id;

                return (
                  <button
                    key={user.id}
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      setSelectedUserId(user.id)
                    }
                    className={[
                      "flex w-full items-center gap-3 rounded-md p-3 text-left",
                      "transition-colors hover:bg-muted",
                      "disabled:cursor-not-allowed disabled:opacity-50",
                      selected ? "bg-muted" : "",
                    ].join(" ")}
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                      {name
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {name}
                      </p>

                      <p className="truncate text-sm text-muted-foreground">
                        @{user.username}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t px-5 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-md border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={
              !selectedUserId ||
              loading ||
              usersLoading
            }
            onClick={handleCreate}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Creating..."
              : "Start Chat"}
          </button>
        </div>
      </div>
    </div>
  );
}