"use client";

import { useEffect, useRef } from "react";

interface VideoStreamProps {
  stream: MediaStream | null;
  muted?: boolean;
  mirror?: boolean;
  className?: string;
  fit?: "cover" | "contain";
}

export function VideoStream({
  stream,
  muted = false,
  mirror = false,
  className = "",
  fit = "cover",
}: VideoStreamProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    video.srcObject = stream;

    if (stream) {
      void video.play().catch((error) => {
        console.error("[VIDEO] Playback failed:", error);
      });
    }

    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={`h-full w-full ${
        fit === "cover" ? "object-cover" : "object-contain"
      } ${mirror ? "scale-x-[-1]" : ""} ${className}`}
    />
  );
}