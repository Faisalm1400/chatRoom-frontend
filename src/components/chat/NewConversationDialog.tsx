
  "use client";

  import {
    useEffect,
    useState,
  } from "react";

  import { searchUsers } from "@/lib/users-api";

  import {
    cancelFriendRequest,
    sendFriendRequest,
  } from "@/lib/friends-api";

  import type { User } from "@/types/auth";

  import axios from "axios";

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

    const [friendLoading, setFriendLoading] =
      useState<string | null>(null);

    const [selectedUserId, setSelectedUserId] =
      useState<string | null>(null);

    const [error, setError] =
      useState<string | null>(null);

    /*
    * Search users
    */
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

    /*
    * Remove current user from search results
    */
    const availableUsers = users.filter(
      (user) => user.id !== currentUserId,
    );

    /*
    * Selected user
    */
    const selectedUser =
      availableUsers.find(
        (user) =>
          user.id === selectedUserId,
      );

    /*
    * Start conversation
    */
    const handleCreate = async () => {
      if (!selectedUserId || loading) {
        return;
      }

      try {
        await onCreate(selectedUserId);

        setSelectedUserId(null);
        setQuery("");
        setUsers([]);
        setError(null);
      } catch (error) {
        console.error(
          "Failed to create conversation:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "Failed to create conversation",
        );
      }
    };

    /*
    * Send friend request
    */

    const handleAddFriend = async (userId: string) => {
      if (loading || friendLoading) return;

      try {
        setFriendLoading(userId);
        setError(null);

        const response = await sendFriendRequest(userId);

        console.log("Friend request sent:", response);

        setUsers((current) =>
          current.map((user) =>
            user.id === userId
              ? {
                ...user,
                friendshipStatus: "PENDING_SENT",
                friendshipId: response.data.id,
              }
              : user,
          ),
        );
      } catch (error) {
        console.error("Failed to send friend request:", error);

        if (axios.isAxiosError(error)) {
          console.error("Status:", error.response?.status);
          console.error("Response:", error.response?.data);

          setError(
            error.response?.data?.message ??
            "Failed to send friend request",
          );
        } else {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to send friend request",
          );
        }
      } finally {
        setFriendLoading(null);
      }
    };


    /*
    * Cancel friend request
    */

    const handleCancelFriendRequest = async (
      user: User,
    ) => {
      if (loading || friendLoading) {
        return;
      }

      if (
        user.friendshipStatus !==
        "PENDING_SENT"
      ) {
        return;
      }

      if (!user.friendshipId) {
        console.error(
          "Cannot cancel friend request: missing friendshipId",
          user,
        );

        setError(
          "Friend request ID not found",
        );

        return;
      }

      try {
        setFriendLoading(user.id);
        setError(null);

        console.log(
          "Cancelling friend request:",
          {
            userId: user.id,
            friendshipId: user.friendshipId,
          },
        );

        await cancelFriendRequest(
          user.friendshipId,
        );

        /*
        * Update this user immediately
        */
        setUsers((current) =>
          current.map((currentUser) =>
            currentUser.id === user.id
              ? {
                ...currentUser,
                friendshipStatus: "NONE",
                friendshipId: undefined,
              }
              : currentUser,
          ),
        );
      } catch (error) {
        console.error(
          "Failed to cancel friend request:",
          error,
        );

        if (axios.isAxiosError(error)) {
          console.error(
            "Status:",
            error.response?.status,
          );

          console.error(
            "Response:",
            error.response?.data,
          );

          console.error(
            "Request URL:",
            error.config?.url,
          );

          setError(
            error.response?.data?.message ??
            "Failed to cancel friend request",
          );
        } else {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to cancel friend request",
          );
        }
      } finally {
        setFriendLoading(null);
      }
    };


    /*
    * Friend action button
    */
    const renderFriendAction = (user: User) => {
      const status =
        user.friendshipStatus ?? "NONE";

      const isLoading =
        friendLoading === user.id;

      /*
      * No friendship
      */
      if (status === "NONE") {
        return (
          <button
            type="button"
            disabled={
              loading ||
              usersLoading ||
              !!friendLoading
            }
            onClick={(event) => {
              event.stopPropagation();

              void handleAddFriend(
                user.id,
              );
            }}
            className="shrink-0 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading
              ? "Sending..."
              : "Add Friend"}
          </button>
        );
      }

      /*
      * Request sent by current user
      */
      if (
        status === "PENDING_SENT"
      ) {
        return (
          <button type="button"
            disabled={loading || usersLoading || !!friendLoading}
            onClick={(event) => {
              event.stopPropagation(); void handleCancelFriendRequest(user)
            }}
            className="shrink-0 rounded-md border border-destructive 
            px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
          > {isLoading ? "Cancelling..." : "Cancel Request"}
          </button>
        );
      }

      /*
      * Request received
      */
      if (
        status === "PENDING_RECEIVED"
      ) {
        return (
          <span className="shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium text-muted-foreground">
            Request Received
          </span>
        );
      }

      /*
      * Already friends
      */
      if (status === "ACCEPTED") {
        return (
          <span className="shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium text-muted-foreground">
            Friend
          </span>
        );
      }

      /*
      * Blocked
      */
      if (status === "BLOCKED") {
        return (
          <span className="shrink-0 rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium text-destructive">
            Blocked
          </span>
        );
      }

      return null;
    };

    /*
    * Close dialog
    */
    const handleClose = () => {
      if (
        loading ||
        friendLoading
      ) {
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
              disabled={
                loading ||
                !!friendLoading
              }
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
              onChange={(event) => {
                const value =
                  event.target.value;

                setQuery(value);

                if (!value.trim()) {
                  setUsers([]);
                  setSelectedUserId(null);
                  setError(null);
                }
              }}
              placeholder="Search by username or name..."
              disabled={
                loading ||
                !!friendLoading
              }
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
                {availableUsers.map(
                  (user) => {
                    const name =
                      user.profile
                        ?.displayName ??
                      user.username;

                    const selected =
                      selectedUserId ===
                      user.id;

                    const status =
                      user.friendshipStatus ??
                      "NONE";

                    return (
                      <div
                        key={user.id}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          setSelectedUserId(
                            user.id,
                          )
                        }
                        onKeyDown={(event) => {
                          if (
                            event.key ===
                            "Enter" ||
                            event.key ===
                            " "
                          ) {
                            event.preventDefault();

                            setSelectedUserId(
                              user.id,
                            );
                          }
                        }}
                        className={[
                          "flex w-full items-center gap-3 rounded-md p-3 text-left",
                          "cursor-pointer transition-colors hover:bg-muted",
                          selected
                            ? "bg-muted"
                            : "",
                        ].join(" ")}
                      >
                        {/* Avatar */}
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                          {name
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        {/* User info */}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">
                            {name}
                          </p>

                          <p className="truncate text-sm text-muted-foreground">
                            @{user.username}
                          </p>

                          {status ===
                            "ACCEPTED" && (
                              <p className="text-xs text-muted-foreground">
                                Friend
                              </p>
                            )}

                          {status ===
                            "PENDING_SENT" && (
                              <p className="text-xs text-muted-foreground">
                                Friend request sent
                              </p>
                            )}

                          {status ===
                            "PENDING_RECEIVED" && (
                              <p className="text-xs text-primary">
                                Friend request received
                              </p>
                            )}

                          {status ===
                            "BLOCKED" && (
                              <p className="text-xs text-destructive">
                                Blocked
                              </p>
                            )}
                        </div>

                        {/* Friend action */}
                        {renderFriendAction(
                          user,
                        )}
                      </div>
                    );
                  },
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t px-5 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={
                loading ||
                !!friendLoading
              }
              className="rounded-md border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
            >
              Cancel
            </button>

            {/* Start chat */}
            <button
              type="button"
              disabled={
                !selectedUser ||
                loading ||
                usersLoading ||
                !!friendLoading ||
                selectedUser.friendshipStatus !==
                "ACCEPTED"
              }
              onClick={handleCreate}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Opening..."
                : "Start Chat"}
            </button>
          </div>
        </div>
      </div>
    );
  }
