"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getMessages } from "@/lib/messages-api";

import {
  MessageReadData,
  useMessageSocket,
  type Message,
} from "./useMessageSocket";

export function useChat(conversationId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /**
   * Messages for which this client has
   * already successfully sent message:read.
   */
  const readMessageIds = useRef<Set<string>>(new Set());

  /**
   * Reset read tracking when changing
   * conversations.
   */
  useEffect(() => {
    readMessageIds.current.clear();
  }, [conversationId]);

  /**
   * Load existing messages.
   */
  useEffect(() => {
    if (!conversationId) {
      return;
    }

    let cancelled = false;

    async function loadMessages() {
      try {
        setLoading(true);
        setError(null);

        const response = await getMessages(conversationId!);

        if (cancelled) {
          return;
        }

        setMessages(response.data);
      } catch (error) {
        if (cancelled) {
          return;
        }

        setError(
          error instanceof Error ? error.message : "Failed to load messages",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  /**
   * New message received.
   */
  const handleNewMessage = useCallback((message: Message) => {
    setMessages((current) => {
      if (current.some((item) => item.id === message.id)) {
        return current;
      }

      return [...current, message];
    });
  }, []);

  /**
   * Message updated.
   */
  const handleMessageUpdated = useCallback((message: Message) => {
    setMessages((current) =>
      current.map((item) => (item.id === message.id ? message : item)),
    );
  }, []);

  /**
   * Message deleted.
   */
  const handleMessageDeleted = useCallback((data: unknown) => {
    if (!data || typeof data !== "object") {
      return;
    }

    const result = data as {
      messageId?: string;
      id?: string;
    };

    const messageId = result.messageId ?? result.id;

    if (!messageId) {
      return;
    }

    setMessages((current) =>
      current.filter((message) => message.id !== messageId),
    );

    /**
     * Also remove it from read tracking.
     */
    readMessageIds.current.delete(messageId);
  }, []);

  /**
   * Message read update received
   * from Socket.IO.
   */
  const handleMessageRead = useCallback((data: MessageReadData) => {
    console.log("👀 message:read:update:", data);

    if (!data?.messageId) {
      return;
    }

    setMessages((current) =>
      current.map((message) => {
        if (message.id !== data.messageId) {
          return message;
        }

        return {
          ...message,

          /**
           * Keep server-provided
           * read/delete information.
           */
          deleteAfterReadAt: data.data?.deleteAfterReadAt ?? null,

          read: data.data?.read ?? true,

          allMembersRead: data.data?.allMembersRead ?? false,
        };
      }),
    );
  }, []);

  const { connected, sendMessage, markAsRead, updateMessage, deleteMessage } =
    useMessageSocket(conversationId, {
      onNewMessage: handleNewMessage,

      onMessageUpdated: handleMessageUpdated,

      onMessageDeleted: handleMessageDeleted,

      onMessageRead: handleMessageRead,
    });

  /**
   * Mark a message as seen.
   */
  const markSeen = useCallback(
    async (messageId: string): Promise<boolean> => {
      if (!conversationId) {
        return false;
      }

      /**
       * Already successfully marked
       * as read.
       */
      if (readMessageIds.current.has(messageId)) {
        return true;
      }

      /**
       * Add immediately.
       *
       * This prevents multiple
       * IntersectionObserver callbacks
       * from sending duplicate events.
       */
      readMessageIds.current.add(messageId);

      console.log("👀 Marking message as read:", {
        conversationId,
        messageId,
      });

      try {
        const response = await markAsRead(messageId);

        if (!response.success) {
          /**
           * Allow retry if server rejected it.
           */
          readMessageIds.current.delete(messageId);

          console.error("❌ message:read failed:", response.message);

          return false;
        }

        console.log("✅ Message marked as read:", messageId);

        return true;
      } catch (error) {
        /**
         * Allow retry after network error.
         */
        readMessageIds.current.delete(messageId);

        console.error("❌ message:read error:", error);

        return false;
      }
    },
    [conversationId, markAsRead],
  );

  /**
   * Send message.
   */
  const send = useCallback(
    async (content: string) => {
      if (!conversationId) {
        throw new Error("Conversation ID is required");
      }

      const response = await sendMessage({
        conversationId,
        content,
      });

      if (!response.success) {
        throw new Error(response.message ?? "Failed to send message");
      }

      return response.data;
    },
    [conversationId, sendMessage],
  );

  return {
    messages: conversationId ? messages : [],

    loading,
    error,
    connected,

    send,

    markAsRead,
    markSeen,

    updateMessage,
    deleteMessage,
  };
}
