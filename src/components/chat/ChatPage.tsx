"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ChatHeader } from "./ChatHeader";
import { ConversationSidebar } from "./ConversationSidebar";
import { ChatWindow } from "./ChatWindow";
import { EmptyChat } from "./EmptyChat";

import { useAuth } from "@/providers/AuthProvider";

import { getUsers } from "@/lib/users-api";
import { createDirectConversation } from "@/lib/conversations-api";

import type { User } from "@/types/auth";
import type { Conversation } from "@/types/conversation";

export function ChatPage() {
    const router = useRouter();

    const [
        selectedConversation,
        setSelectedConversation,
    ] = useState<Conversation | null>(null);

    const [users, setUsers] = useState<User[]>([]);

    const [usersLoading, setUsersLoading] =
        useState(false);

    const {
        user,
        loading: authLoading,
        logout,
    } = useAuth();

    /**
     * Redirect unauthenticated users
     */
    useEffect(() => {
        if (!authLoading && !user) {
            router.replace("/login");
        }
    }, [authLoading, user, router]);

    /**
     * Load users
     */
    useEffect(() => {
        if (!user) {
            return;
        }

        const loadUsers = async () => {
            try {
                setUsersLoading(true);

                const data = await getUsers();

                setUsers(data);
            } catch (error) {
                console.error(
                    "Failed to load users:",
                    error,
                );
            } finally {
                setUsersLoading(false);
            }
        };

        loadUsers();
    }, [user]);

    /**
     * Logout
     */
    const handleLogout = async () => {
        try {
            await logout();
            router.replace("/login");
        } catch (error) {
            console.error(
                "Logout failed:",
                error,
            );
        }
    };

    /**
     * Create direct conversation
     */
    const handleCreateConversation = async (
        userId: string,
        addConversation: (
            conversation: Conversation,
        ) => void,
    ) => {
        try {
            const conversation =
                await createDirectConversation(userId);

            // Immediately add it to the conversation list
            addConversation(conversation);

            // Open the conversation
            setSelectedConversation(conversation);
        } catch (error) {
            console.error(
                "Failed to create conversation:",
                error,
            );

            throw error;
        }
    };

    /**
     * Wait for authentication restoration
     */
    if (authLoading || !user) {
        return (
            <main className="flex h-screen items-center justify-center">
                <p className="text-sm text-muted-foreground">
                    Loading...
                </p>
            </main>
        );
    }

    return (
        <main className="flex h-screen flex-col">
            <ChatHeader
                user={user}
                onLogout={handleLogout}
            />

            <div className="flex min-h-0 flex-1">
                <ConversationSidebar
                    selectedConversationId={
                        selectedConversation?.id ?? null
                    }
                    onSelect={setSelectedConversation}
                    currentUserId={user.id}
                    onCreateConversation={
                        handleCreateConversation
                    }
                />

                {!selectedConversation ? (
                    <EmptyChat />
                ) : (
                    <ChatWindow
                        conversation={selectedConversation}
                        user={user}
                    />
                )}
            </div>
        </main>
    );
}