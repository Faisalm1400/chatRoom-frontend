
"use client";

import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react";

interface CallControlsProps {
  isMuted: boolean;
  isCameraOff: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onEndCall: () => void;
}

export function CallControls({
  isMuted,
  isCameraOff,
  onToggleMute,
  onToggleCamera,
  onEndCall,
}: CallControlsProps) {
  return (
    <div className="flex items-center justify-center gap-5">

      <button
        onClick={onToggleMute}
        aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
        className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
          isMuted
            ? "bg-white text-black"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
      </button>

      <button
        onClick={onEndCall}
        aria-label="End call"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white transition hover:bg-red-700"
      >
        <PhoneOff size={25} />
      </button>

      <button
        onClick={onToggleCamera}
        aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
        className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
          isCameraOff
            ? "bg-white text-black"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {isCameraOff ? (
          <VideoOff size={22} />
        ) : (
          <Video size={22} />
        )}
      </button>

    </div>
  );
}
