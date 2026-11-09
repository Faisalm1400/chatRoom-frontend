"use client";

import { Phone, PhoneOff, Video } from "lucide-react";

interface IncomingCallDialogProps {
  callerName: string;
  callerAvatar?: string | null;
  callType: "AUDIO" | "VIDEO";
  onAccept: () => void;
  onReject: () => void;
}

export function IncomingCallDialog({
  callerName,
  callerAvatar,
  callType,
  onAccept,
  onReject,
}: IncomingCallDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border bg-background p-6 text-center shadow-2xl">
        {callerAvatar ? (
          <img
            src={callerAvatar}
            alt={callerName}
            className="mx-auto mb-4 size-20 rounded-full object-cover"
          />
        ) : (
          <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold">
            {callerName.charAt(0).toUpperCase()}
          </div>
        )}

        <h2 className="text-xl font-semibold">{callerName}</h2>

        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          {callType === "VIDEO" ? (
            <Video size={16} />
          ) : (
            <Phone size={16} />
          )}
          Incoming {callType.toLowerCase()} call...
        </p>

        <div className="mt-8 flex justify-center gap-8">
          <button
            type="button"
            onClick={onReject}
            className="flex size-14 items-center justify-center rounded-full bg-red-500 text-white transition hover:bg-red-600"
            aria-label="Reject call"
          >
            <PhoneOff size={22} />
          </button>

          <button
            type="button"
            onClick={onAccept}
            className="flex size-14 items-center justify-center rounded-full bg-green-500 text-white transition hover:bg-green-600"
            aria-label="Accept call"
          >
            <Phone size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}