
"use client";

import type { Call } from "@/types/call.types";
import { VideoStream } from "./VideoStream";
import { CallControls } from "./CallControls";

interface ActiveCallProps {
    call: Call;
    participantName: string;
    localStream: MediaStream | null;
    remoteStream: MediaStream | null;
    isMicEnabled: boolean;
    isCameraEnabled: boolean;
    mediaError: string | null;
    onToggleMicrophone: () => void;
    onToggleCamera: () => void;
    onEndCall: () => void;
}

export function ActiveCall({
    call,
    participantName,
    localStream,
    remoteStream,
    isMicEnabled,
    isCameraEnabled,
    mediaError,
    onToggleMicrophone,
    onToggleCamera,
    onEndCall,
}: ActiveCallProps) {
    const isVideoCall = call.type === "VIDEO";

    return (
        <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#09090b] text-white">

            {/* Header */}
            <header className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between p-5">
                <div>
                    <h2 className="text-lg font-semibold">
                        {participantName}
                    </h2>

                    <p className="mt-1 text-sm text-white/60">
                        {remoteStream
                            ? "Connected"
                            : "Connecting..."}
                    </p>
                </div>

                <div className="rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs text-white/70 backdrop-blur-md">
                    {isVideoCall ? "Video call" : "Audio call"}
                </div>
            </header>

            {/* Main remote video */}
            <main className="relative flex flex-1 items-center justify-center overflow-hidden">

                {isVideoCall && remoteStream ? (
                    <VideoStream
                        stream={remoteStream}
                        fit="contain"
                        className="absolute inset-0"
                    />
                ) : (
                    <div className="flex flex-col items-center gap-5">
                        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-white/10 text-4xl font-semibold">
                            {participantName.charAt(0).toUpperCase()}
                        </div>

                        <div className="text-center">
                            <h3 className="text-xl font-semibold">
                                {participantName}
                            </h3>

                            <p className="mt-2 text-sm text-white/50">
                                {remoteStream
                                    ? "Connected"
                                    : "Waiting for participant..."}
                            </p>
                        </div>
                    </div>
                )}

                {/* Local camera preview */}
                {isVideoCall && localStream && (
                    <div className="absolute bottom-28 right-5 z-10 h-36 w-52 overflow-hidden rounded-2xl border border-white/20 bg-neutral-900 shadow-2xl sm:bottom-28 sm:right-8 sm:h-48 sm:w-64">
                        <VideoStream
                            stream={localStream}
                            muted
                            mirror
                        />

                        <span className="absolute bottom-2 left-2 rounded-md bg-black/50 px-2 py-1 text-xs">
                            You
                        </span>
                    </div>
                )}

                {/* Media error */}
                {mediaError && (
                    <div className="absolute bottom-24 left-1/2 z-20 w-[90%] max-w-md -translate-x-1/2 rounded-xl border border-red-500/30 bg-red-950/80 p-3 text-center text-sm text-red-200">
                        {mediaError}
                    </div>
                )}
            </main>

            {/* Call controls */}
            <footer className="relative z-20 flex items-center justify-center border-t border-white/10 bg-[#111113] px-5 py-2">
                <CallControls
                    isMuted={!isMicEnabled}
                    isCameraOff={!isCameraEnabled}
                    onToggleMute={onToggleMicrophone}
                    onToggleCamera={onToggleCamera}
                    onEndCall={onEndCall}
                />
            </footer>
        </div>
    );
}
