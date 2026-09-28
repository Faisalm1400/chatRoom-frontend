"use client";

import { useEffect, useEffectEvent } from "react";

import { useSocket } from "@/providers/SocketProvider";

import type { Conversation } from "@/types/conversation";

export interface FriendRequestUser {
  id: string;
  username: string;
  profile: {
    displayName: string;
    avatarUrl: string | null;
  } | null;
}

export interface FriendRequest {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "BLOCKED";
  createdAt: string;
  updatedAt: string;
  requester?: FriendRequestUser;
  addressee?: FriendRequestUser;
}

export interface FriendRequestNewPayload {
  friendship: FriendRequest;
}

export interface FriendRequestSentPayload {
  friendship: FriendRequest;
}

export interface FriendRequestAcceptedPayload {
  friendship: FriendRequest;
  conversation: Conversation;
}

export interface FriendRequestRejectedPayload {
  friendshipId: string;
}

export interface FriendRequestCancelledPayload {
  friendshipId: string;
}

export interface FriendErrorPayload {
  message: string;
}

interface FriendSocketHandlers {
  onRequestNew?: (data: FriendRequestNewPayload) => void;

  onRequestSent?: (data: FriendRequestSentPayload) => void;

  onRequestAccepted?: (data: FriendRequestAcceptedPayload) => void;

  onRequestRejected?: (data: FriendRequestRejectedPayload) => void;

  onRequestCancelled?: (data: FriendRequestCancelledPayload) => void;

  onError?: (data: FriendErrorPayload) => void;
}

export function useFriendSocket(handlers: FriendSocketHandlers) {

  const { socket, connected } = useSocket();

  const onRequestNew = useEffectEvent((data: FriendRequestNewPayload) => {

    handlers.onRequestNew?.(data);
  });

  const onRequestSent = useEffectEvent((data: FriendRequestSentPayload) => {
    console.log("📤 friend:request:sent", data);

    handlers.onRequestSent?.(data);
  });

  const onRequestAccepted = useEffectEvent(
    (data: FriendRequestAcceptedPayload) => {
      console.log("📥 friend:request:accepted", data);

      handlers.onRequestAccepted?.(data);
    },
  );

  const onRequestRejected = useEffectEvent(
    (data: FriendRequestRejectedPayload) => {
      console.log("📥 friend:request:rejected", data);

      handlers.onRequestRejected?.(data);
    },
  );

  const onRequestCancelled = useEffectEvent(
    (data: FriendRequestCancelledPayload) => {
      console.log("📥 friend:request:cancelled", data);

      handlers.onRequestCancelled?.(data);
    },
  );

  const onError = useEffectEvent((data: FriendErrorPayload) => {
    console.error("📥 friend:error", data);

    handlers.onError?.(data);
  });

  useEffect(() => {
    console.log("🔎 Friend socket effect:", {
      socketExists: !!socket,
      socketId: socket?.id,
      connected,
    });

    if (!socket || !connected) {
      console.log("⏳ Friend socket listeners waiting...");

      return;
    }

    console.log("🔌 Registering friend socket listeners", socket.id);

    const handleRequestNew = (data: FriendRequestNewPayload) => {
      console.log("🔥 RECEIVED friend:request:new", data);

      onRequestNew(data);
    };

    const handleRequestSent = (data: FriendRequestSentPayload) => {
      console.log("📤 RECEIVED friend:request:sent", data);

      onRequestSent(data);
    };

    const handleRequestAccepted = (data: FriendRequestAcceptedPayload) => {
      console.log("📥 RECEIVED friend:request:accepted", data);

      onRequestAccepted(data);
    };

    const handleRequestRejected = (data: FriendRequestRejectedPayload) => {
      console.log("📥 RECEIVED friend:request:rejected", data);

      onRequestRejected(data);
    };

    const handleRequestCancelled = (data: FriendRequestCancelledPayload) => {
      console.log("📥 RECEIVED friend:request:cancelled", data);

      onRequestCancelled(data);
    };

    const handleError = (data: FriendErrorPayload) => {
      console.error("📥 RECEIVED friend:error", data);

      onError(data);
    };

    socket.on("friend:request:new", handleRequestNew);

    socket.on("friend:request:sent", handleRequestSent);

    socket.on("friend:request:accepted", handleRequestAccepted);

    socket.on("friend:request:rejected", handleRequestRejected);

    socket.on("friend:request:cancelled", handleRequestCancelled);

    socket.on("friend:error", handleError);

    return () => {
      console.log("🧹 Removing friend socket listeners", socket.id);

      socket.off("friend:request:new", handleRequestNew);

      socket.off("friend:request:sent", handleRequestSent);

      socket.off("friend:request:accepted", handleRequestAccepted);

      socket.off("friend:request:rejected", handleRequestRejected);

      socket.off("friend:request:cancelled", handleRequestCancelled);

      socket.off("friend:error", handleError);
    };
  }, [socket, connected]);
}
