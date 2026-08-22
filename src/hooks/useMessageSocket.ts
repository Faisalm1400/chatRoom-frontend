"use client";

import {
  useCallback,
  useEffect,
  useRef,
} from "react";

import { useSocket } from "@/providers/SocketProvider";

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  updatedAt: string;

  [key: string]: unknown;
}

interface MessageResponse {
  success: boolean;
  message?: string;
  data?: Message;
}

interface ReadResponse {
  success: boolean;
  message?: string;
  data?: {
    messageId: string;
    read: boolean;
    allMembersRead: boolean;
    deleteAfterReadAt: string | null;
  };
}

interface SendMessageInput {
  conversationId: string;
  content: string;
  [key: string]: unknown;
}

interface UpdateMessageInput {
  messageId: string;
  content: string;
}

interface JoinConversationResponse {
  success: boolean;
  message?: string;
  conversationId?: string;
}

export interface MessageReadData {
  conversationId: string;
  messageId: string;
  data: {
    messageId: string;
    read: boolean;
    allMembersRead: boolean;
    deleteAfterReadAt: string | null;
  };
}

interface MessageSocketHandlers {
  onNewMessage?: (message: Message) => void;
  onMessageRead?: (
    data: MessageReadData,
  ) => void;
  onMessageUpdated?: (
    message: Message,
  ) => void;
  onMessageDeleted?: (
    data: unknown,
  ) => void;
}

export function useMessageSocket(
  conversationId: string | null,
  handlers?: MessageSocketHandlers,
) {
  const { socket, connected } = useSocket();

  /**
   * Keep the latest handlers without
   * forcing socket listeners to be
   * recreated on every render.
   */
  const handlersRef =
    useRef<MessageSocketHandlers | undefined>(
      handlers,
    );

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  /**
   * Join conversation room
   */
  useEffect(() => {
    if (!connected || !conversationId) {
      return;
    }

    console.log(
      "➡️ Joining conversation:",
      conversationId,
    );

    socket.emit(
      "conversation:join",
      {
        conversationId,
      },
      (
        response: JoinConversationResponse,
      ) => {
        console.log(
          "⬅️ conversation:join response:",
          response,
        );

        if (!response.success) {
          console.error(
            "Failed to join conversation:",
            response.message,
          );
        }
      },
    );

    return () => {
      console.log(
        "➡️ Leaving conversation:",
        conversationId,
      );

      socket.emit(
        "conversation:leave",
        {
          conversationId,
        },
      );
    };
  }, [
    socket,
    connected,
    conversationId,
  ]);

  /**
   * Send message
   */
  const sendMessage = useCallback(
    (
      input: SendMessageInput,
    ): Promise<MessageResponse> => {
      return new Promise((resolve) => {
        if (!connected) {
          resolve({
            success: false,
            message:
              "Socket is not connected",
          });

          return;
        }

        socket.emit(
          "message:send",
          input,
          (
            response: MessageResponse,
          ) => {
            resolve(response);
          },
        );
      });
    },
    [socket, connected],
  );

  /**
   * Mark message as read
   */
  const markAsRead = useCallback(
    (
      messageId: string,
    ): Promise<ReadResponse> => {
      return new Promise((resolve) => {
        if (!connected) {
          resolve({
            success: false,
            message:
              "Socket is not connected",
          });

          return;
        }

        if (!conversationId) {
          resolve({
            success: false,
            message:
              "Conversation ID is required",
          });

          return;
        }

        console.log(
          "📖 Sending message:read:",
          {
            conversationId,
            messageId,
          },
        );

        socket.emit(
          "message:read",
          {
            conversationId,
            messageId,
          },
          (
            response: ReadResponse,
          ) => {
            console.log(
              "📖 message:read response:",
              response,
            );

            resolve(response);
          },
        );
      });
    },
    [
      socket,
      connected,
      conversationId,
    ],
  );

  /**
   * Update message
   */
  const updateMessage = useCallback(
    (
      input: UpdateMessageInput,
    ): Promise<MessageResponse> => {
      return new Promise((resolve) => {
        if (!connected) {
          resolve({
            success: false,
            message:
              "Socket is not connected",
          });

          return;
        }

        if (!conversationId) {
          resolve({
            success: false,
            message:
              "Conversation ID is required",
          });

          return;
        }

        socket.emit(
          "message:update",
          {
            conversationId,
            ...input,
          },
          (
            response: MessageResponse,
          ) => {
            resolve(response);
          },
        );
      });
    },
    [
      socket,
      connected,
      conversationId,
    ],
  );

  /**
   * Delete message
   */
  const deleteMessage = useCallback(
    (
      messageId: string,
    ): Promise<MessageResponse> => {
      return new Promise((resolve) => {
        if (!connected) {
          resolve({
            success: false,
            message:
              "Socket is not connected",
          });

          return;
        }

        if (!conversationId) {
          resolve({
            success: false,
            message:
              "Conversation ID is required",
          });

          return;
        }

        socket.emit(
          "message:delete",
          {
            conversationId,
            messageId,
          },
          (
            response: MessageResponse,
          ) => {
            resolve(response);
          },
        );
      });
    },
    [
      socket,
      connected,
      conversationId,
    ],
  );

  /**
   * Register incoming message events.
   *
   * IMPORTANT:
   * Do not depend on `handlers` here.
   * handlers is stored in a ref.
   */
  useEffect(() => {
    if (!connected || !conversationId) {
      return;
    }

    const handleNewMessage = (
      message: Message,
    ) => {
      console.log(
        "🔥 message:new received:",
        message,
      );

      if (
        message.conversationId !==
        conversationId
      ) {
        return;
      }

      handlersRef.current?.onNewMessage?.(
        message,
      );
    };

    const handleMessageRead = (
      data: MessageReadData,
    ) => {
      console.log(
        "👀 message:read:update received:",
        data,
      );

      if (
        data.conversationId !==
        conversationId
      ) {
        return;
      }

      handlersRef.current?.onMessageRead?.(
        data,
      );
    };

    const handleMessageUpdated = (
      message: Message,
    ) => {
      console.log(
        "✏️ message:updated received:",
        message,
      );

      if (
        message.conversationId !==
        conversationId
      ) {
        return;
      }

      handlersRef.current?.onMessageUpdated?.(
        message,
      );
    };

    const handleMessageDeleted = (
      data: unknown,
    ) => {
      console.log(
        "🗑️ message:deleted received:",
        data,
      );

      handlersRef.current?.onMessageDeleted?.(
        data,
      );
    };

    socket.on(
      "message:new",
      handleNewMessage,
    );

    socket.on(
      "message:read:update",
      handleMessageRead,
    );

    socket.on(
      "message:updated",
      handleMessageUpdated,
    );

    socket.on(
      "message:deleted",
      handleMessageDeleted,
    );

    return () => {
      socket.off(
        "message:new",
        handleNewMessage,
      );

      socket.off(
        "message:read:update",
        handleMessageRead,
      );

      socket.off(
        "message:updated",
        handleMessageUpdated,
      );

      socket.off(
        "message:deleted",
        handleMessageDeleted,
      );
    };
  }, [
    socket,
    connected,
    conversationId,
  ]);

  return {
    connected,
    sendMessage,
    markAsRead,
    updateMessage,
    deleteMessage,
  };
}