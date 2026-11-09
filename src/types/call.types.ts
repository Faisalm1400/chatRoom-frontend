import type { Socket } from "socket.io-client";

export type CallType = "AUDIO" | "VIDEO";

export type CallStatus =
  | "INITIATED"
  | "RINGING"
  | "ACCEPTED"
  | "REJECTED"
  | "MISSED"
  | "CANCELLED"
  | "ENDED"
  | "FAILED";

export interface CallParticipant {
  id: string;
  username: string;
  profile: {
    displayName: string | null;
    avatarUrl: string | null;
  } | null;
}

export interface Call {
  id: string;
  conversationId: string;
  callerId: string;
  receiverId: string;

  caller: CallParticipant;
  receiver: CallParticipant;

  type: CallType;
  status: CallStatus;

  createdAt?: string;
  answeredAt?: string | null;
  endedAt?: string | null;
}

export interface IncomingCallPayload {
  callId: string;
  conversationId: string;
  callerId: string;
  caller: CallParticipant;
  type: CallType;
}

export interface InitiateCallPayload {
  conversationId: string;
  targetUserId: string;
  type: CallType;
}

export interface InitiateCallResponse {
  success: boolean;
  message?: string;
  data?: Call;
}

export interface CallActionPayload {
  callId: string;
}

export interface CallSignalPayload {
  callId: string;
  targetUserId: string;
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export interface CallState {
  activeCall: Call | null;
  incomingCall: IncomingCallPayload | null;
  outgoingCall: Call | null;
  isConnecting: boolean;
  error: string | null;
}

export interface CallSocketContext {
  socket: Socket | null;
}