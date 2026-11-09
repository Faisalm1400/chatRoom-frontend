
"use client";

import { PhoneOff, Video, Mic } from "lucide-react";

interface OutgoingCallDialogProps {
    receiverName: string;
    receiverAvatar?: string | null;
    callType: "AUDIO" | "VIDEO";
    onCancel: () => void;
}

export function OutgoingCallDialog({
    receiverName,
    receiverAvatar,
    callType,
    onCancel,
}: OutgoingCallDialogProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl bg-zinc-950 p-8 text-white shadow-2xl">
                <div className="mb-8 text-center">
                    <p className="text-sm text-zinc-400">
                        Outgoing {callType === "VIDEO" ? "video" : "audio"} call
                    </p>

                    <div className="mx-auto mt-6 flex size-24 items-center justify-center overflow-hidden rounded-full bg-zinc-800">
                        {receiverAvatar ? (
                            <img
                                src={receiverAvatar}
                                alt={receiverName}
                                className="size-full object-cover"
                            />
                        ) : (
                            <span className="text-3xl font-semibold">
                                {receiverName.charAt(0).toUpperCase()}
                            </span>
                        )}
                    </div>

                    <h2 className="mt-4 text-xl font-semibold">
                        {receiverName}
                    </h2>

                    <p className="mt-2 animate-pulse text-sm text-zinc-400">
                        Calling...
                    </p>
                </div>

                <div className="flex items-center justify-center gap-8">
                    <div className="flex flex-col items-center gap-2">
                        <div className="flex size-12 items-center justify-center rounded-full bg-zinc-800">
                            <Mic size={20} />
                        </div>
                        <span className="text-xs text-zinc-400">
                            Microphone
                        </span>
                    </div>

                    {callType === "VIDEO" && (
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex size-12 items-center justify-center rounded-full bg-zinc-800">
                                <Video size={20} />
                            </div>
                            <span className="text-xs text-zinc-400">
                                Camera
                            </span>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex flex-col items-center gap-2"
                    >
                        <span className="flex size-12 items-center justify-center rounded-full bg-red-600 transition hover:bg-red-700">
                            <PhoneOff size={20} />
                        </span>
                        <span className="text-xs text-zinc-400">
                            End call
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}
