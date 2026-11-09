
"use client";

import { useEffect, useRef, useState } from "react";

import { MessageItem } from "@/components/chat/MessageItem";
import { useChat } from "@/hooks/useChat";
import { useCall } from "@/providers/CallProvider";
import type { User } from "@/types/auth";
import { MessageInput } from "./MessageInput";

interface ChatWindowProps {
    conversationId: string;
    conversationName: string;
    receiverId: string;
    user: User;
}

const BOTTOM_THRESHOLD = 100;

export function ChatConversation({
    conversationId,
    conversationName,
    receiverId,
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

    const {
        initiateCall,
        isConnecting,
        error: callError,
    } = useCall();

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

        if (!container) return;

        const distanceFromBottom =
            container.scrollHeight -
            container.scrollTop -
            container.clientHeight;

        const atBottom =
            distanceFromBottom <= BOTTOM_THRESHOLD;

        isAtBottomRef.current = atBottom;

        if (atBottom) {
            setNewMessageCount(0);
        }
    };

    /**
     * Listen for scrolling.
     */
    useEffect(() => {
        const container = messagesContainerRef.current;

        if (!container) return;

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

        if (newMessages <= 0) return;

        /**
         * User is already at the bottom.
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

        if (!container) return;

        container.scrollTo({
            top: container.scrollHeight,
            behavior: "smooth",
        });

        isAtBottomRef.current = true;
        setNewMessageCount(0);
    };

    /**
     * Start audio call.
     */
    const handleAudioCall = () => {
        initiateCall(
            conversationId,
            receiverId,
            "AUDIO",
        );
    };

    /**
     * Start video call.
     */
    const handleVideoCall = () => {
        initiateCall(
            conversationId,
            receiverId,
            "VIDEO",
        );
    };

    return (
        <section className="relative flex min-w-0 flex-1 flex-col">
            <header className="flex h-16 items-center justify-between border-b px-6">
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

                <div className="flex items-center gap-2">
                    {/* Audio Call */}
                    <button
                        type="button"
                        onClick={handleAudioCall}
                        disabled={!connected || isConnecting}
                        title="Start audio call"
                        className="flex size-10 items-center justify-center rounded-full transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7a2 2 0 0 1 1.73 2.03z" />
                        </svg>
                    </button>

                    {/* Video Call */}
                    <button
                        type="button"
                        onClick={handleVideoCall}
                        disabled={!connected || isConnecting}
                        title="Start video call"
                        className="flex size-10 items-center justify-center rounded-full transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect
                                x="3"
                                y="7"
                                width="13"
                                height="10"
                                rx="2"
                            />
                            <path d="m16 10 5-3v10l-5-3" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* Call status */}
            {isConnecting && (
                <div className="border-b p-3 text-center text-sm">
                    Connecting to {conversationName}...
                </div>
            )}

            {callError && (
                <div className="border-b p-3 text-center text-sm text-destructive">
                    {callError}
                </div>
            )}

            {/* Messages */}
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

                {/* New messages indicator */}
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

            {/* Message input */}
            <MessageInput
                connected={connected}
                onSend={send}
            />
        </section>
    );
}
