
"use client";

import { useEffect, useRef, useState } from "react";

import { MessageItem } from "@/components/chat/MessageItem";
import { useChat } from "@/hooks/useChat";
import type { User } from "@/types/auth";
import { MessageInput } from "./MessageInput";

interface ChatWindowProps {
    conversationId: string;
    conversationName: string;
    user: User;
}

const BOTTOM_THRESHOLD = 100;

export function ChatConversation({
    conversationId,
    conversationName,
    user,
}: ChatWindowProps) {
    const {
        messages,
        loading,
        error,
        connected,
        send,
        markSeen,
    } = useChat(conversationId);

    const messagesContainerRef =
        useRef<HTMLDivElement | null>(null);

    const previousMessageCountRef = useRef(0);
    const isInitialLoadRef = useRef(true);
    const isAtBottomRef = useRef(true);

    const [newMessageCount, setNewMessageCount] =
        useState(0);

    /**
     * Check if the user is close to the bottom.
     */
    const checkIfAtBottom = () => {
        const container = messagesContainerRef.current;

        if (!container) {
            return;
        }

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        const atBottom =
            distanceFromBottom <= BOTTOM_THRESHOLD;

        isAtBottomRef.current = atBottom;

        /**
         * If the user manually scrolls back to the bottom,
         * clear the new-message indicator.
         */
        if (atBottom) {
            setNewMessageCount(0);
        }
    };

    /**
     * Listen for scrolling.
     */
    useEffect(() => {
        const container = messagesContainerRef.current;

        if (!container) {
            return;
        }

        container.addEventListener(
            "scroll",
            checkIfAtBottom,
            { passive: true },
        );

        return () => {
            container.removeEventListener(
                "scroll",
                checkIfAtBottom,
            );
        };
    }, []);

    /**
     * Handle messages changing.
     */
    useEffect(() => {
        const container = messagesContainerRef.current;

        if (!container || messages.length === 0) {
            return;
        }

        /**
         * Initial message load.
         *
         * Start at the bottom of the conversation.
         */
        if (isInitialLoadRef.current) {
            container.scrollTop = container.scrollHeight;

            isInitialLoadRef.current = false;
            previousMessageCountRef.current =
                messages.length;

            return;
        }

        const previousCount =
            previousMessageCountRef.current;

        const newMessages =
            messages.length - previousCount;

        previousMessageCountRef.current =
            messages.length;

        /**
         * Nothing new was added.
         */
        if (newMessages <= 0) {
            return;
        }

        /**
         * User is already at the bottom.
         *
         * Keep them at the newest message.
         */
        if (isAtBottomRef.current) {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: "smooth",
            });

            return;
        }

        /**
         * User is reading older messages.
         *
         * Don't move their scroll position.
         */
        setNewMessageCount(
            (count) => count + newMessages,
        );
    }, [messages]);

    /**
     * Scroll to newest message.
     */
    const scrollToBottom = () => {
        const container = messagesContainerRef.current;

        if (!container) {
            return;
        }

        container.scrollTo({
            top: container.scrollHeight,
            behavior: "smooth",
        });

        isAtBottomRef.current = true;
        setNewMessageCount(0);
    };

    return (
        <section className="relative flex min-w-0 flex-1 flex-col">
            <header className="flex h-16 items-center border-b px-6">
                <div>
                    <h2 className="font-semibold capitalize">
                        {conversationName}
                    </h2>

                    <p className="text-xs text-muted-foreground">
                        {connected
                            ? "Connected"
                            : "Connecting..."}
                    </p>
                </div>
            </header>

            <div className="relative min-h-0 flex-1">
                <div
                    ref={messagesContainerRef}
                    className="h-full overflow-y-auto p-6"
                >
                    {loading && (
                        <p className="text-sm text-muted-foreground">
                            Loading messages...
                        </p>
                    )}

                    {error && (
                        <p className="text-sm text-destructive">
                            {error}
                        </p>
                    )}

                    <div className="space-y-3">
                        {messages.map((message) => (
                            <MessageItem
                                key={message.id}
                                message={message}
                                currentUserId={user.id}
                                onSeen={markSeen}
                            />
                        ))}
                    </div>
                </div>

                {newMessageCount > 0 && (
                    <button
                        type="button"
                        onClick={scrollToBottom}
                        className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg transition hover:opacity-90"
                    >
                        {newMessageCount === 1
                            ? "1 new message"
                            : `${newMessageCount} new messages`}
                    </button>
                )}
            </div>

            <MessageInput
                connected={connected}
                onSend={send}
            />
        </section>
    );
}
