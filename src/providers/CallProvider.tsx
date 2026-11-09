
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    type ReactNode,
} from "react";

import { useSocket } from "@/providers/SocketProvider";
import { useAuth } from "@/providers/AuthProvider";

import { useCallSocket } from "@/hooks/calls/useCallSocket";
import { useWebRTC } from "@/hooks/calls/useWebRTC";

import type { CallType } from "@/types/call.types";

interface CallContextValue {
    initiateCall: (
        conversationId: string,
        targetUserId: string,
        type: CallType,
    ) => void;

    incomingCall: ReturnType<typeof useCallSocket>["incomingCall"];
    outgoingCall: ReturnType<typeof useCallSocket>["outgoingCall"];
    activeCall: ReturnType<typeof useCallSocket>["activeCall"];

    acceptCall: (callId: string) => void;
    rejectCall: (callId: string) => void;
    cancelCall: (callId: string) => void;
    endCall: (callId: string) => void;

    isConnecting: boolean;
    error: string | null;

    localStream: MediaStream | null;
    remoteStream: MediaStream | null;
    mediaError: string | null;

    isMicEnabled: boolean;
    isCameraEnabled: boolean;

    toggleMicrophone: () => void;
    toggleCamera: () => void;
}

const CallContext = createContext<CallContextValue | null>(null);

export function CallProvider({
    children,
}: {
    children: ReactNode;
}) {
    const { socket } = useSocket();
    const { user } = useAuth();

    // Socket call management
    const callSocket = useCallSocket(socket);

    const {
        initiateCall,
        incomingCall,
        outgoingCall,
        activeCall,
        acceptCall,
        rejectCall,
        cancelCall,
        endCall,
        isConnecting,
        error,
        sendOffer,
        sendAnswer,
        sendIceCandidate,
    } = callSocket;

    const isCaller = activeCall?.callerId === user?.id;

    const targetUserId = activeCall
        ? isCaller
            ? activeCall.receiverId
            : activeCall.callerId
        : "";

    // WebRTC management
    const webRTC = useWebRTC({
        callId: activeCall?.id ?? null,
        targetUserId,
        callType: activeCall?.type ?? "AUDIO",
        sendOffer,
        sendAnswer,
        sendIceCandidate,
    });

    const {
        localStream,
        remoteStream,
        mediaError,
        createOffer,
        handleOffer,
        handleAnswer,
        handleIceCandidate,
        cleanup,
        isMicEnabled,
        isCameraEnabled,
        toggleMicrophone,
        toggleCamera,
    } = webRTC;

    // Caller creates the offer after the call is accepted.
    useEffect(() => {
        if (!activeCall?.id || !isCaller) return;

        void createOffer();
    }, [activeCall?.id, isCaller, createOffer]);

    // Global WebRTC signaling listeners.
    useEffect(() => {
        if (!activeCall?.id) return;

        const callId = activeCall.id;

        const handleOfferReceived = (payload: {
            callId: string;
            callerId: string;
            offer: RTCSessionDescriptionInit;
        }) => {
            if (payload.callId !== callId || isCaller) return;

            void handleOffer(payload.offer);
        };

        const handleAnswerReceived = (payload: {
            callId: string;
            userId: string;
            answer: RTCSessionDescriptionInit;
        }) => {
            if (payload.callId !== callId || !isCaller) return;

            void handleAnswer(payload.answer);
        };

        const handleIceCandidateReceived = (payload: {
            callId: string;
            userId: string;
            candidate: RTCIceCandidateInit;
        }) => {
            if (payload.callId !== callId) return;

            void handleIceCandidate(payload.candidate);
        };

        socket.on("call:offer", handleOfferReceived);
        socket.on("call:answer", handleAnswerReceived);
        socket.on(
            "call:ice-candidate",
            handleIceCandidateReceived,
        );

        return () => {
            socket.off("call:offer", handleOfferReceived);
            socket.off("call:answer", handleAnswerReceived);
            socket.off(
                "call:ice-candidate",
                handleIceCandidateReceived,
            );
        };
    }, [
        socket,
        activeCall?.id,
        isCaller,
        handleOffer,
        handleAnswer,
        handleIceCandidate,
    ]);

    // Clean up media when the call ends.
    useEffect(() => {
        if (!activeCall?.id) {
            cleanup();
        }
    }, [activeCall?.id, cleanup]);

    // Clean up media when the provider unmounts.
    useEffect(() => {
        return () => {
            cleanup();
        };
    }, [cleanup]);

    // Context value
    const value = useMemo<CallContextValue>(
        () => ({
            initiateCall,
            incomingCall,
            outgoingCall,
            activeCall,

            acceptCall,
            rejectCall,
            cancelCall,
            endCall,

            isConnecting,
            error,

            localStream,
            remoteStream,
            mediaError,

            isMicEnabled,
            isCameraEnabled,

            toggleMicrophone,
            toggleCamera,
        }),
        [
            initiateCall,
            incomingCall,
            outgoingCall,
            activeCall,
            acceptCall,
            rejectCall,
            cancelCall,
            endCall,
            isConnecting,
            error,
            localStream,
            remoteStream,
            mediaError,
            isMicEnabled,
            isCameraEnabled,
            toggleMicrophone,
            toggleCamera,
        ],
    );

    return (
        <CallContext.Provider value={value}>
            {children}
        </CallContext.Provider>
    );
}

export function useCall() {
    const context = useContext(CallContext);

    if (!context) {
        throw new Error(
            "useCall must be used within a CallProvider",
        );
    }

    return context;
}
