import { io, type Socket } from "socket.io-client";

import { authStorage } from "./auth-storage";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(
      process.env.NEXT_PUBLIC_API_URL!,
      {
        autoConnect: true,
        transports: ["websocket"],
      },
    );
  }

  return socket;
}

export function connectSocket() {
  const socket = getSocket();

  const accessToken =
    authStorage.getAccessToken();

  if (!accessToken) {
    console.error(
      "Cannot connect socket: access token missing",
    );

    return null;
  }

  socket.auth = {
    token: accessToken,
  };

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
}

export function disconnectSocket() {
  if (socket?.connected) {
    socket.disconnect();
  }
}