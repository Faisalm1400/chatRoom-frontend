
"use client";

import { useSocket } from "@/providers/SocketProvider";
import { useCallSocket } from "@/hooks/calls/useCallSocket";

export function useCall() {
  const { socket, connected } = useSocket();

  const call = useCallSocket(socket);

  return {
    ...call,
    socketConnected: connected,
  };
}
