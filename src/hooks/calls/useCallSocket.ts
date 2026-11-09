"use client";

import { useCallback, useEffect, useState } from "react";
import type { Socket } from "socket.io-client";

import type {
  Call,
  CallActionPayload,
  CallSignalPayload,
  CallState,
  CallType,
  IncomingCallPayload,
  InitiateCallPayload,
  InitiateCallResponse,
} from "@/types/call.types";

const initialState: CallState = {
  activeCall: null,
  incomingCall: null,
  outgoingCall: null,
  isConnecting: false,
  error: null,
};

export function useCallSocket(socket: Socket | null) {
  const [state, setState] = useState<CallState>(initialState);

  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (payload: IncomingCallPayload) => {

      setState((prev) => ({
        ...prev,
        incomingCall: payload,
        outgoingCall: null,
        error: null,
      }));
    };

    const handleCallAccepted = (payload: {
      callId: string;
      userId: string;
    }) => {

      setState((prev) => {

        if (!prev.outgoingCall || prev.outgoingCall.id !== payload.callId) {
          console.error("[CALL] Outgoing call not found or ID mismatch");
          return prev;
        }

        return {
          ...prev,
          activeCall: {
            ...prev.outgoingCall,
            status: "ACCEPTED",
          },
          outgoingCall: null,
          incomingCall: null,
          isConnecting: false,
          error: null,
        };
      });
    };

    const handleCallRejected = () => {
      setState((prev) => ({
        ...prev,
        incomingCall: null,
        outgoingCall: null,
        activeCall: null,
        isConnecting: false,
      }));
    };

    const handleCallCancelled = () => {
      setState((prev) => ({
        ...prev,
        incomingCall: null,
        outgoingCall: null,
        activeCall: null,
        isConnecting: false,
      }));
    };

    const handleCallEnded = () => {
      setState((prev) => ({
        ...prev,
        incomingCall: null,
        outgoingCall: null,
        activeCall: null,
        isConnecting: false,
      }));
    };

    const handleCallBusy = () => {
      setState((prev) => ({
        ...prev,
        outgoingCall: null,
        activeCall: null,
        isConnecting: false,
        error: "The user is currently busy.",
      }));
    };

    const handleCallError = (payload: { message?: string }) => {
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: payload?.message ?? "Something went wrong with the call.",
      }));
    };

    socket.on("call:incoming", handleIncomingCall);
    socket.on("call:accepted", handleCallAccepted);
    socket.on("call:rejected", handleCallRejected);
    socket.on("call:cancelled", handleCallCancelled);
    socket.on("call:ended", handleCallEnded);
    socket.on("call:busy", handleCallBusy);
    socket.on("call:error", handleCallError);

    return () => {
      socket.off("call:incoming", handleIncomingCall);
      socket.off("call:accepted", handleCallAccepted);
      socket.off("call:rejected", handleCallRejected);
      socket.off("call:cancelled", handleCallCancelled);
      socket.off("call:ended", handleCallEnded);
      socket.off("call:busy", handleCallBusy);
      socket.off("call:error", handleCallError);
    };
  }, [socket]);

  const initiateCall = useCallback(
    (conversationId: string, receiverId: string, type: CallType) => {
      if (!socket?.connected) {
        setState((prev) => ({
          ...prev,
          error: "Socket is not connected.",
        }));
        return;
      }

      if (state.activeCall || state.outgoingCall || state.incomingCall) {
        return;
      }

      const payload: InitiateCallPayload = {
        conversationId,
        targetUserId: receiverId,
        type,
      };

      setState((prev) => ({
        ...prev,
        isConnecting: true,
        error: null,
      }));

      socket.emit(
        "call:initiate",
        payload,
        (response: InitiateCallResponse) => {
          if (!response.success || !response.data) {
            setState((prev) => ({
              ...prev,
              isConnecting: false,
              error: response.message || "Failed to initiate call.",
            }));
            return;
          }

          const call: Call = {
            id: response.data.id,
            conversationId: response.data.conversationId,
            callerId: response.data.callerId,
            receiverId: response.data.receiverId,

            caller: {
              id: response.data.caller.id,
              username: response.data.caller.username,
              profile: response.data.caller.profile
                ? {
                    displayName: response.data.caller.profile.displayName,
                    avatarUrl: response.data.caller.profile.avatarUrl,
                  }
                : null,
            },

            receiver: {
              id: response.data.receiver.id,
              username: response.data.receiver.username,
              profile: response.data.receiver.profile
                ? {
                    displayName: response.data.receiver.profile.displayName,
                    avatarUrl: response.data.receiver.profile.avatarUrl,
                  }
                : null,
            },

            type: response.data.type,
            status: response.data.status,
            createdAt: response.data.createdAt,
            answeredAt: response.data.answeredAt,
            endedAt: response.data.endedAt,
          };

          setState((prev) => ({
            ...prev,
            outgoingCall: call,
            isConnecting: false,
            error: null,
          }));
        },
      );
    },
    [socket, state.activeCall, state.outgoingCall, state.incomingCall],
  );

  const acceptCall = useCallback(
    (callId: string) => {
      if (!socket?.connected) return;

      setState((prev) => ({
        ...prev,
        isConnecting: true,
        error: null,
      }));

      socket.emit(
        "call:accept",
        { callId },
        (response: { success: boolean; message?: string; data?: Call }) => {
          if (!response.success || !response.data) {
            setState((prev) => ({
              ...prev,
              isConnecting: false,
              error: response.message || "Failed to accept call.",
            }));
            return;
          }

          setState((prev) => ({
            ...prev,
            activeCall: response.data!,
            incomingCall: null,
            outgoingCall: null,
            isConnecting: false,
            error: null,
          }));
        },
      );
    },
    [socket],
  );

  const rejectCall = useCallback(
    (callId: string) => {
      if (!socket?.connected) return;

      socket.emit("call:reject", { callId });

      setState((prev) => ({
        ...prev,
        incomingCall: null,
      }));
    },
    [socket],
  );

  const cancelCall = useCallback(
    (callId: string) => {
      if (!socket?.connected) return;

      socket.emit("call:cancel", { callId });

      setState((prev) => ({
        ...prev,
        outgoingCall: null,
        isConnecting: false,
      }));
    },
    [socket],
  );

  const endCall = useCallback(
    (callId: string) => {
      if (!socket?.connected) return;

      socket.emit("call:end", { callId });

      setState((prev) => ({
        ...prev,
        activeCall: null,
        isConnecting: false,
      }));
    },
    [socket],
  );

  const sendOffer = useCallback(
    (payload: CallSignalPayload) => {
      socket?.emit("call:offer", payload);
    },
    [socket],
  );

  const sendAnswer = useCallback(
    (payload: CallSignalPayload) => {
      socket?.emit("call:answer", payload);
    },
    [socket],
  );

  const sendIceCandidate = useCallback(
    (payload: CallSignalPayload) => {
      socket?.emit("call:ice-candidate", payload);
    },
    [socket],
  );

  const setActiveCall = useCallback((call: Call | null) => {
    setState((prev) => ({
      ...prev,
      activeCall: call,
      incomingCall: null,
      outgoingCall: null,
      isConnecting: false,
    }));
  }, []);

  const clearCallError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    initiateCall,
    acceptCall,
    rejectCall,
    cancelCall,
    endCall,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    setActiveCall,
    clearCallError,
  };
}
