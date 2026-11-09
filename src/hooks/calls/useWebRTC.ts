"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseWebRTCOptions {
  callId: string | null;
  targetUserId: string;
  callType: "AUDIO" | "VIDEO";
  sendOffer: (payload: {
    callId: string;
    targetUserId: string;
    offer?: RTCSessionDescriptionInit;
  }) => void;
  sendAnswer: (payload: {
    callId: string;
    targetUserId: string;
    answer?: RTCSessionDescriptionInit;
  }) => void;
  sendIceCandidate: (payload: {
    callId: string;
    targetUserId: string;
    candidate?: RTCIceCandidateInit;
  }) => void;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export function useWebRTC({
  callId,
  targetUserId,
  callType,
  sendOffer,
  sendAnswer,
  sendIceCandidate,
}: UseWebRTCOptions) {
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingIceCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(callType === "VIDEO");
  const [mediaError, setMediaError] = useState<string | null>(null);

  const startLocalStream = useCallback(async () => {
    try {
      setMediaError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === "VIDEO",
      });

      localStreamRef.current = stream;
      setLocalStream(stream);

      return stream;
    } catch (error) {
      console.error("[WEBRTC] Camera/microphone error:", error);

      setMediaError(
        error instanceof Error ? error.message : "Unknown media error",
      );

      throw error;
    }
  }, [callType]);

  const createPeerConnection = useCallback(() => {
    if (peerRef.current) return peerRef.current;

    const peer = new RTCPeerConnection(ICE_SERVERS);

    peer.onicecandidate = (event) => {
      if (!event.candidate || !callId) return;

      sendIceCandidate({
        callId,
        targetUserId,
        candidate: event.candidate.toJSON(),
      });
    };

    peer.ontrack = (event) => {
      const [stream] = event.streams;

      if (stream) {
        setRemoteStream(stream);
      }
    };

    peer.onconnectionstatechange = () => {
      //   console.log("[WEBRTC] Local stream status:", {
      //     exists: !!localStreamRef.current,
      //     tracks: localStreamRef.current?.getTracks().map((track) => ({
      //       kind: track.kind,
      //       enabled: track.enabled,
      //       readyState: track.readyState,
      //     })),
      //   });
    };

    peerRef.current = peer;

    return peer;
  }, [callId, targetUserId, sendIceCandidate]);

  const flushPendingIceCandidates = useCallback(async () => {
    const peer = peerRef.current;

    if (!peer?.remoteDescription) return;

    while (pendingIceCandidatesRef.current.length > 0) {
      const candidate = pendingIceCandidatesRef.current.shift();

      if (!candidate) continue;

      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("[WEBRTC] Failed to add queued ICE candidate:", error);
      }
    }
  }, []);

  const addLocalTracks = useCallback(
    async (peer: RTCPeerConnection) => {
      const stream = localStreamRef.current ?? (await startLocalStream());

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });
    },
    [startLocalStream],
  );

  // Caller creates and sends the offer after the receiver accepts.
  const createOffer = useCallback(async () => {
    if (!callId) return;

    try {
      const peer = createPeerConnection();

      await addLocalTracks(peer);

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      sendOffer({
        callId,
        targetUserId,
        offer,
      });
    } catch (error) {
      console.error("Could not create WebRTC offer:", error);
      setMediaError("Could not start the call.");
    }
  }, [callId, createPeerConnection, addLocalTracks, sendOffer, targetUserId]);

  // Receiver handles the caller's offer and sends an answer.
  const handleOffer = useCallback(
    async (offer: RTCSessionDescriptionInit) => {
      if (!callId) return;

      try {
        const peer = createPeerConnection();

        await addLocalTracks(peer);

        await peer.setRemoteDescription(new RTCSessionDescription(offer));

        // Process ICE candidates received before the remote description.
        await flushPendingIceCandidates();

        const answer = await peer.createAnswer();

        await peer.setLocalDescription(answer);

        sendAnswer({
          callId,
          targetUserId,
          answer,
        });
      } catch (error) {
        console.error("[WEBRTC] Could not handle offer:", error);
        setMediaError("Could not establish the call connection.");
      }
    },
    [
      callId,
      createPeerConnection,
      addLocalTracks,
      flushPendingIceCandidates,
      sendAnswer,
      targetUserId,
    ],
  );

  const handleAnswer = useCallback(
    async (answer: RTCSessionDescriptionInit) => {
      const peer = peerRef.current;

      if (!peer) return;

      try {
        await peer.setRemoteDescription(new RTCSessionDescription(answer));

        await flushPendingIceCandidates();
      } catch (error) {
        console.error("[WEBRTC] Could not handle answer:", error);
      }
    },
    [flushPendingIceCandidates],
  );

  const handleIceCandidate = useCallback(
    async (candidate: RTCIceCandidateInit) => {
      const peer = peerRef.current;

      if (!peer) {
        pendingIceCandidatesRef.current.push(candidate);
        return;
      }

      if (!peer.remoteDescription) {
        pendingIceCandidatesRef.current.push(candidate);
        return;
      }

      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("[WEBRTC] Could not add ICE candidate:", error);
      }
    },
    [],
  );

  const toggleMicrophone = useCallback(() => {
    const track = localStreamRef.current?.getAudioTracks()[0];

    if (!track) return;

    track.enabled = !track.enabled;
    setIsMicEnabled(track.enabled);
  }, []);

  const toggleCamera = useCallback(() => {
    const track = localStreamRef.current?.getVideoTracks()[0];

    if (!track) return;

    track.enabled = !track.enabled;
    setIsCameraEnabled(track.enabled);
  }, []);

  const cleanup = useCallback(() => {
    peerRef.current?.close();
    peerRef.current = null;

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    pendingIceCandidatesRef.current = [];

    setLocalStream(null);
    setRemoteStream(null);
    setIsMicEnabled(true);
    setIsCameraEnabled(callType === "VIDEO");
  }, [callType]);

  useEffect(() => cleanup, [cleanup]);

  return {
    localStream,
    remoteStream,
    mediaError,
    isMicEnabled,
    isCameraEnabled,
    startLocalStream,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    toggleMicrophone,
    toggleCamera,
    cleanup,
  };
}
