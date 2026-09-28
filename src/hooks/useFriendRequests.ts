"use client";

import { useCallback, useEffect, useState } from "react";

import {
  acceptFriendRequest,
  cancelFriendRequest,
  getFriendRequests,
  getSentFriendRequests,
} from "@/lib/friends-api";

import { useFriendSocket, type FriendRequest } from "./useFriendSocket";

export function useFriendRequests() {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<FriendRequest[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRequests() {
      try {
        setLoading(true);
        setError(null);

        const [incomingResponse, sentResponse] = await Promise.all([
          getFriendRequests(),
          getSentFriendRequests(),
        ]);

        if (cancelled) return;

        setRequests((current) => {
          const merged = new Map(
            current.map((request) => [request.id, request]),
          );

          for (const request of incomingResponse.data) {
            merged.set(request.id, request);
          }

          return Array.from(merged.values());
        });

        setSentRequests((current) => {
          const merged = new Map(
            current.map((request) => [request.id, request]),
          );

          for (const request of sentResponse.data) {
            merged.set(request.id, request);
          }

          return Array.from(merged.values());
        });
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load friend requests:", error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load friend requests",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRequests();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * New incoming request
   */
  const handleRequestNew = useCallback(
    (data: { friendship: FriendRequest }) => {
      setRequests((current) => {
        const exists = current.some(
          (request) => request.id === data.friendship.id,
        );

        if (exists) return current;

        return [data.friendship, ...current];
      });
    },
    [],
  );

  /*
   * New outgoing request
   */
  const handleRequestSent = useCallback(
    (data: { friendship: FriendRequest }) => {
      setSentRequests((current) => {
        const exists = current.some(
          (request) => request.id === data.friendship.id,
        );

        if (exists) return current;

        return [data.friendship, ...current];
      });
    },
    [],
  );

  /*
   * Request accepted
   */
  const handleRequestAccepted = useCallback(
    (data: { friendship: FriendRequest }) => {
      setRequests((current) =>
        current.filter((request) => request.id !== data.friendship.id),
      );

      setSentRequests((current) =>
        current.filter((request) => request.id !== data.friendship.id),
      );
    },
    [],
  );

  /*
   * Request rejected by receiver
   */
  const handleRequestRejected = useCallback(
    (data: { friendshipId: string }) => {
      setRequests((current) =>
        current.filter((request) => request.id !== data.friendshipId),
      );

      setSentRequests((current) =>
        current.filter((request) => request.id !== data.friendshipId),
      );
    },
    [],
  );

  /*
   * Request cancelled
   */
  const handleRequestCancelled = useCallback(
    (data: { friendshipId: string }) => {
      setRequests((current) =>
        current.filter((request) => request.id !== data.friendshipId),
      );

      setSentRequests((current) =>
        current.filter((request) => request.id !== data.friendshipId),
      );
    },
    [],
  );

  /*
   * Accept incoming request
   */
  const acceptRequest = useCallback(async (requestId: string) => {
    try {
      setError(null);

      await acceptFriendRequest(requestId);

      setRequests((current) =>
        current.filter((request) => request.id !== requestId),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to accept friend request",
      );

      throw error;
    }
  }, []);

  /*
   * Cancel / reject request
   */
  const cancelRequest = useCallback(async (requestId: string) => {
    try {
      setError(null);

      await cancelFriendRequest(requestId);

      setRequests((current) =>
        current.filter((request) => request.id !== requestId),
      );

      setSentRequests((current) =>
        current.filter((request) => request.id !== requestId),
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to remove friend request",
      );

      throw error;
    }
  }, []);

  useFriendSocket({
    onRequestNew: handleRequestNew,
    onRequestSent: handleRequestSent,
    onRequestAccepted: handleRequestAccepted,
    onRequestRejected: handleRequestRejected,
    onRequestCancelled: handleRequestCancelled,
  });

  return {
    requests,
    sentRequests,
    loading,
    error,
    acceptRequest,
    cancelRequest,
  };
}
