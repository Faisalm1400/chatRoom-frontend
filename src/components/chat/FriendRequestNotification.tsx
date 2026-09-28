
"use client";

import { useState } from "react";

import {
    useFriendRequests,
} from "@/hooks/useFriendRequests";

export function FriendRequestNotification() {
    const {
        requests,
        sentRequests,
        loading,
        acceptRequest,
        cancelRequest,
    } = useFriendRequests();

    const [open, setOpen] = useState(false);

    const [processingId, setProcessingId] =
        useState<string | null>(null);

    const handleAccept = async (
        requestId: string,
    ) => {
        try {
            setProcessingId(requestId);

            await acceptRequest(requestId);
        } catch (error) {
            console.error(
                "Failed to accept friend request:",
                error,
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleCancel = async (
        requestId: string,
    ) => {
        try {
            setProcessingId(requestId);

            await cancelRequest(requestId);
        } catch (error) {
            console.error(
                "Failed to cancel friend request:",
                error,
            );
        } finally {
            setProcessingId(null);
        }
    };

    const totalRequests =
        requests.length + sentRequests.length;

    return (
        <div className="relative border-b">
            {/* Header */}
            <button
                type="button"
                onClick={() =>
                    setOpen((current) => !current)
                }
                className="flex w-full items-center justify-between px-4 py-3 hover:bg-muted"
            >
                <div className="flex items-center gap-2">
                    <span className="font-medium">
                        Friend Requests
                    </span>

                    {totalRequests > 0 && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                            {totalRequests}
                        </span>
                    )}
                </div>

                <span className="text-sm text-muted-foreground">
                    {open ? "▲" : "▼"}
                </span>
            </button>

            {/* Dropdown */}
            {open && (
                <div className="max-h-96 overflow-y-auto border-t">
                    {loading ? (
                        <p className="p-4 text-center text-sm text-muted-foreground">
                            Loading requests...
                        </p>
                    ) : (
                        <div>
                            {/* =========================
                                INCOMING REQUESTS
                            ========================== */}

                            <div>
                                <div className="border-b bg-muted/30 px-4 py-2">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Incoming Requests
                                    </p>
                                </div>

                                {requests.length === 0 ? (
                                    <p className="px-4 py-3 text-sm text-muted-foreground">
                                        No incoming requests
                                    </p>
                                ) : (
                                    <div className="divide-y">
                                        {requests.map(
                                            (request) => {
                                                const requester =
                                                    request.requester;

                                                const name =
                                                    requester
                                                        ?.profile
                                                        ?.displayName ??
                                                    requester
                                                        ?.username ??
                                                    "Unknown user";

                                                const username =
                                                    requester?.username;

                                                const processing =
                                                    processingId ===
                                                    request.id;

                                                return (
                                                    <div
                                                        key={
                                                            request.id
                                                        }
                                                        className="flex items-center gap-3 p-3"
                                                    >
                                                        {/* Avatar */}
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                                                            {name
                                                                .charAt(
                                                                    0,
                                                                )
                                                                .toUpperCase()}
                                                        </div>

                                                        {/* User */}
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium">
                                                                {
                                                                    name
                                                                }
                                                            </p>

                                                            {username && (
                                                                <p className="truncate text-xs text-muted-foreground">
                                                                    @
                                                                    {
                                                                        username
                                                                    }
                                                                </p>
                                                            )}

                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                Wants
                                                                to be
                                                                your
                                                                friend
                                                            </p>
                                                        </div>

                                                        {/* Actions */}
                                                        <div className="flex shrink-0 gap-2">
                                                            {/* Reject */}
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    processing
                                                                }
                                                                onClick={() =>
                                                                    handleCancel(
                                                                        request.id,
                                                                    )
                                                                }
                                                                className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {processing
                                                                    ? "..."
                                                                    : "Reject"}
                                                            </button>

                                                            {/* Accept */}
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    processing
                                                                }
                                                                onClick={() =>
                                                                    handleAccept(
                                                                        request.id,
                                                                    )
                                                                }
                                                                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {processing
                                                                    ? "..."
                                                                    : "Accept"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* =========================
                                SENT REQUESTS
                            ========================== */}

                            <div>
                                <div className="border-b border-t bg-muted/30 px-4 py-2">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Sent Requests
                                    </p>
                                </div>

                                {sentRequests.length === 0 ? (
                                    <p className="px-4 py-3 text-sm text-muted-foreground">
                                        No pending sent requests
                                    </p>
                                ) : (
                                    <div className="divide-y">
                                        {sentRequests.map(
                                            (request) => {
                                                const addressee =
                                                    request.addressee;

                                                const name =
                                                    addressee
                                                        ?.profile
                                                        ?.displayName ??
                                                    addressee
                                                        ?.username ??
                                                    "Unknown user";

                                                const username =
                                                    addressee?.username;

                                                const processing =
                                                    processingId ===
                                                    request.id;

                                                return (
                                                    <div
                                                        key={
                                                            request.id
                                                        }
                                                        className="flex items-center gap-3 p-3"
                                                    >
                                                        {/* Avatar */}
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium"
                                                        >
                                                            {name
                                                                .charAt(
                                                                    0,
                                                                )
                                                                .toUpperCase()}
                                                        </div>

                                                        {/* User */}
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium">
                                                                {
                                                                    name
                                                                }
                                                            </p>

                                                            {username && (
                                                                <p className="truncate text-xs text-muted-foreground">
                                                                    @
                                                                    {
                                                                        username
                                                                    }
                                                                </p>
                                                            )}

                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                Friend
                                                                request
                                                                sent
                                                            </p>
                                                        </div>

                                                        {/* Cancel */}
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                processing
                                                            }
                                                            onClick={() =>
                                                                handleCancel(
                                                                    request.id,
                                                                )
                                                            }
                                                            className="shrink-0 rounded-md border border-destructive px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {processing
                                                                ? "..."
                                                                : "Cancel"}
                                                        </button>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
