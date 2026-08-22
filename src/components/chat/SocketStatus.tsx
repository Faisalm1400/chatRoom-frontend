"use client";

import { useSocket } from "@/providers/SocketProvider";

export function SocketStatus() {
  const { socket, connected } =
    useSocket();

  return (
    <div>
      <p>
        Status:{" "}
        {connected
          ? "Connected"
          : "Disconnected"}
      </p>

      <p>
        Socket ID:{" "}
        {socket?.id ?? "None"}
      </p>
    </div>
  );
}