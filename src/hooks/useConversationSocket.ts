"use client";

import {
  useEffect,
  useEffectEvent,
} from "react";

import { useSocket } from "@/providers/SocketProvider";

import type { Conversation } from "@/types/conversation";

interface ConversationSocketHandlers {
  onNew?: (
    conversation: Conversation,
  ) => void;

  onUpdated?: (
    conversation: Conversation,
  ) => void;

  onDeleted?: (
    data: unknown,
  ) => void;

  onMemberAdded?: (
    data: unknown,
  ) => void;

  onMemberRemoved?: (
    data: unknown,
  ) => void;

  onLeft?: (
    data: unknown,
  ) => void;
}

export function useConversationSocket(
  handlers: ConversationSocketHandlers,
) {
  const {
    socket,
    connected,
  } = useSocket();

  const onNew = useEffectEvent(
    (conversation: Conversation) => {
      handlers.onNew?.(conversation);
    },
  );

  const onUpdated = useEffectEvent(
    (conversation: Conversation) => {
      handlers.onUpdated?.(conversation);
    },
  );

  const onDeleted = useEffectEvent(
    (data: unknown) => {
      handlers.onDeleted?.(data);
    },
  );

  const onMemberAdded =
    useEffectEvent(
      (data: unknown) => {
        handlers.onMemberAdded?.(data);
      },
    );

  const onMemberRemoved =
    useEffectEvent(
      (data: unknown) => {
        handlers.onMemberRemoved?.(data);
      },
    );

  const onLeft = useEffectEvent(
    (data: unknown) => {
      handlers.onLeft?.(data);
    },
  );

  useEffect(() => {
    if (!connected) {
      return;
    }

    socket.on(
      "conversation:new",
      onNew,
    );

    socket.on(
      "conversation:updated",
      onUpdated,
    );

    socket.on(
      "conversation:deleted",
      onDeleted,
    );

    socket.on(
      "conversation:member:added",
      onMemberAdded,
    );

    socket.on(
      "conversation:member:removed",
      onMemberRemoved,
    );

    socket.on(
      "conversation:left",
      onLeft,
    );

    return () => {
      socket.off(
        "conversation:new",
        onNew,
      );

      socket.off(
        "conversation:updated",
        onUpdated,
      );

      socket.off(
        "conversation:deleted",
        onDeleted,
      );

      socket.off(
        "conversation:member:added",
        onMemberAdded,
      );

      socket.off(
        "conversation:member:removed",
        onMemberRemoved,
      );

      socket.off(
        "conversation:left",
        onLeft,
      );
    };
  }, [
    socket,
    connected,
  ]);
}