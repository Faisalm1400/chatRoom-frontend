"use client";

import { useCallback, useEffect, useState } from "react";

import { getConversations } from "@/lib/conversations-api";

import type { Conversation } from "@/types/conversation";

import { useConversationSocket } from "./useConversationSocket";
import { useConversationMessageSocket } from "./useConversationMessageSocket";
import { Message } from "./useMessageSocket";
import { useAuth } from "@/providers/AuthProvider";

export function useConversations(selectedConversationId: string | null) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  /**
   * Initial load
   */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await getConversations();

        if (cancelled) {
          return;
        }

        setConversations(response.data);
      } catch (error) {
        if (cancelled) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load conversations",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Manual reload
   */
  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getConversations();

      setConversations(response.data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load conversations",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const addConversation = useCallback((conversation: Conversation) => {
    setConversations((current) => {
      const exists = current.some((item) => item.id === conversation.id);

      if (exists) {
        return current;
      }

      return [conversation, ...current];
    });
  }, []);

  const handleNew = useCallback(
    (conversation: Conversation) => {
      addConversation(conversation);
    },
    [addConversation],
  );

  const handleNewMessage = useCallback(
    (message: Message) => {
      setConversations((current) => {
        const conversation = current.find(
          (item) => item.id === message.conversationId,
        );

        if (!conversation) {
          return current;
        }

        const isOwnMessage = message.senderId === user?.id;

        const isSelectedConversation =
          message.conversationId === selectedConversationId;

        const updatedConversation = {
          ...conversation,
          lastMessage: message,

          unreadCount:
            isOwnMessage || isSelectedConversation
              ? (conversation.unreadCount ?? 0)
              : (conversation.unreadCount ?? 0) + 1,
        };

        return [
          updatedConversation,
          ...current.filter((item) => item.id !== message.conversationId),
        ];
      });
    },
    [user?.id, selectedConversationId],
  );

  /**
   * Conversation updated
   */
  const handleUpdated = useCallback((conversation: Conversation) => {
    setConversations((current) => {
      const exists = current.some((item) => item.id === conversation.id);

      if (!exists) {
        return [conversation, ...current];
      }

      return [
        {
          ...current.find((item) => item.id === conversation.id),
          ...conversation,
        } as Conversation,
        ...current.filter((item) => item.id !== conversation.id),
      ];
    });
  }, []);

  /**
   * Conversation deleted
   */
  const handleDeleted = useCallback((data: unknown) => {
    if (!data || typeof data !== "object") {
      return;
    }

    const result = data as {
      conversationId?: string;
      id?: string;
    };

    const conversationId = result.conversationId ?? result.id;

    if (!conversationId) {
      return;
    }

    setConversations((current) =>
      current.filter((conversation) => conversation.id !== conversationId),
    );
  }, []);

  const markConversationAsRead = useCallback((conversationId: string) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              unreadCount: 0,
            }
          : conversation,
      ),
    );
  }, []);

  /**
   * Member added
   *
   * For now, reload the conversation
   * list because the backend event
   * may only return the member.
   */
  const handleMemberAdded = useCallback(() => {
    // We can optimize this later.
    reload();
  }, [reload]);

  /**
   * Member removed
   */
  const handleMemberRemoved = useCallback(() => {
    reload();
  }, [reload]);

  /**
   * User left conversation
   */
  const handleLeft = useCallback((data: unknown) => {
    if (!data || typeof data !== "object") {
      return;
    }

    const result = data as {
      conversationId?: string;
    };

    if (!result.conversationId) {
      return;
    }

    setConversations((current) =>
      current.filter(
        (conversation) => conversation.id !== result.conversationId,
      ),
    );
  }, []);

  useConversationSocket({
    onNew: handleNew,
    onUpdated: handleUpdated,
    onDeleted: handleDeleted,
    onMemberAdded: handleMemberAdded,
    onMemberRemoved: handleMemberRemoved,
    onLeft: handleLeft,
  });

  useConversationMessageSocket({
    onNewMessage: handleNewMessage,
  });

  return {
    conversations,
    loading,
    error,
    reload,
    markConversationAsRead,
    addConversation,
  };
}
