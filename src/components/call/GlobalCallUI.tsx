"use client";

import { useCall } from "@/providers/CallProvider";
import { useAuth } from "@/providers/AuthProvider";

import { IncomingCallDialog } from "./IncomingCallDialog";
import { OutgoingCallDialog } from "./OutgoingCallDialog";
import { ActiveCall } from "./ActiveCall";

export function GlobalCallUI() {
    const { user } = useAuth();

    const {
        incomingCall,
        outgoingCall,
        activeCall,
        acceptCall,
        rejectCall,
        cancelCall,
        endCall,
        localStream,
        remoteStream,
        mediaError,
        isMicEnabled,
        isCameraEnabled,
        toggleMicrophone,
        toggleCamera,
    } = useCall();

    // Determine the other participant.
    const participant = activeCall
        ? activeCall.callerId === user?.id
            ? activeCall.receiver
            : activeCall.caller
        : null;

    const participantName =
        participant?.profile?.displayName ||
        participant?.username ||
        "Unknown user";

    const participantAvatar =
        participant?.profile?.avatarUrl ?? null;

    if (activeCall) {
        return (
            <ActiveCall
                call={activeCall}
                participantName={participantName}
                localStream={localStream}
                remoteStream={remoteStream}
                isMicEnabled={isMicEnabled}
                isCameraEnabled={isCameraEnabled}
                mediaError={mediaError}
                onToggleMicrophone={toggleMicrophone}
                onToggleCamera={toggleCamera}
                onEndCall={() => endCall(activeCall.id)}
            />
        );
    }

    if (outgoingCall) {
        return (
            <OutgoingCallDialog
                receiverName={
                    outgoingCall.receiver.profile?.displayName ||
                    outgoingCall.receiver.username
                }
                receiverAvatar={
                    outgoingCall.receiver.profile?.avatarUrl ?? null
                }
                callType={outgoingCall.type}
                onCancel={() => cancelCall(outgoingCall.id)}
            />
        );
    }

    if (incomingCall) {
        return (
            <IncomingCallDialog
                callerName={
                    incomingCall.caller.profile?.displayName ||
                    incomingCall.caller.username
                }
                callerAvatar={
                    incomingCall.caller.profile?.avatarUrl ?? null
                }
                callType={incomingCall.type}
                onAccept={() => acceptCall(incomingCall.callId)}
                onReject={() => rejectCall(incomingCall.callId)}
            />
        );
    }

    return null;
}