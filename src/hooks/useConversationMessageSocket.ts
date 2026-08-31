
"use client";

import {
  useEffect,
  useEffectEvent,
} from "react";

import { useSocket } from "@/providers/SocketProvider";

import type { Message } from "./useMessageSocket";

interface ConversationMessageSocketHandlers {
  onNewMessage?: (
    message: Message,
  ) => void;
}

export function useConversationMessageSocket(
  handlers: ConversationMessageSocketHandlers,
) {
  const {
    socket,
    connected,
  } = useSocket();

  const onNewMessage = useEffectEvent(
    (message: Message) => {
      console.log(
        "📥 Global message:new:",
        message,
      );

      handlers.onNewMessage?.(message);
    },
  );

  useEffect(() => {
    if (!connected) {
      return;
    }

    console.log(
      "🔌 Registering global message:new listener",
    );

    const handleNewMessage = (
      message: Message,
    ) => {
      onNewMessage(message);
    };

    socket.on(
      "message:new",
      handleNewMessage,
    );

    return () => {
      console.log(
        "🔌 Removing global message:new listener",
      );

      socket.off(
        "message:new",
        handleNewMessage,
      );
    };
  }, [
    socket,
    connected,
  ]);
}
