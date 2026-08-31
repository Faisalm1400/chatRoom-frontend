"use client";

import { useEffect } from "react";

import { useSocket } from "@/providers/SocketProvider";

interface JoinResponse {
  success: boolean;
  message?: string;
  conversationId?: string;
}

export function useConversationRoom(
  conversationId: string | null,
) {
  const {
    socket,
    connected,
  } = useSocket();

  useEffect(() => {
    if (
      !connected ||
      !conversationId
    ) {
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
      (response: JoinResponse) => {
        console.log(
          "⬅️ Join response:",
          response,
        );
      },
    );

    return () => {
      console.log(
        "➡️ Leaving socket room:",
        conversationId,
      );

      socket.emit(
        "conversation:room:leave",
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
}