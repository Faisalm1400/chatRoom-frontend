"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getConversations,
} from "@/lib/conversations-api";

import type {
  Conversation,
} from "@/types/conversation";

import {
  useConversationSocket,
} from "./useConversationSocket";

export function useConversations() {
  const [conversations, setConversations] =
    useState<Conversation[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  /**
   * Initial load
   */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response =
          await getConversations();

        if (cancelled) {
          return;
        }

        setConversations(
          response.data,
        );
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
  const reload = useCallback(
    async () => {
      try {
        setLoading(true);
        setError(null);

        const response =
          await getConversations();

        setConversations(
          response.data,
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load conversations",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  /**
   * New conversation
   */
  const handleNew = useCallback(
    (
      conversation: Conversation,
    ) => {
      setConversations(
        (current) => {
          const exists =
            current.some(
              (item) =>
                item.id ===
                conversation.id,
            );

          if (exists) {
            return current;
          }

          return [
            conversation,
            ...current,
          ];
        },
      );
    },
    [],
  );

  /**
   * Conversation updated
   */
  const handleUpdated =
    useCallback(
      (
        conversation: Conversation,
      ) => {
        setConversations(
          (current) =>
            current.map(
              (item) =>
                item.id ===
                conversation.id
                  ? {
                      ...item,
                      ...conversation,
                    }
                  : item,
            ),
        );
      },
      [],
    );

  /**
   * Conversation deleted
   */
  const handleDeleted =
    useCallback(
      (data: unknown) => {
        if (
          !data ||
          typeof data !==
            "object"
        ) {
          return;
        }

        const result =
          data as {
            conversationId?: string;
            id?: string;
          };

        const conversationId =
          result.conversationId ??
          result.id;

        if (!conversationId) {
          return;
        }

        setConversations(
          (current) =>
            current.filter(
              (conversation) =>
                conversation.id !==
                conversationId,
            ),
        );
      },
      [],
    );

  /**
   * Member added
   *
   * For now, reload the conversation
   * list because the backend event
   * may only return the member.
   */
  const handleMemberAdded =
    useCallback(() => {
      // We can optimize this later.
      reload();
    }, [reload]);

  /**
   * Member removed
   */
  const handleMemberRemoved =
    useCallback(() => {
      reload();
    }, [reload]);

  /**
   * User left conversation
   */
  const handleLeft =
    useCallback(
      (data: unknown) => {
        if (
          !data ||
          typeof data !==
            "object"
        ) {
          return;
        }

        const result =
          data as {
            conversationId?: string;
          };

        if (
          !result.conversationId
        ) {
          return;
        }

        setConversations(
          (current) =>
            current.filter(
              (conversation) =>
                conversation.id !==
                result.conversationId,
            ),
        );
      },
      [],
    );

  useConversationSocket({
    onNew: handleNew,
    onUpdated: handleUpdated,
    onDeleted: handleDeleted,
    onMemberAdded:
      handleMemberAdded,
    onMemberRemoved:
      handleMemberRemoved,
    onLeft: handleLeft,
  });

  return {
    conversations,
    loading,
    error,
    reload,
  };
}
