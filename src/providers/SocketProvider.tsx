"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Socket } from "socket.io-client";

import {
  getSocket,
  connectSocket,
  disconnectSocket,
} from "@/lib/socket";

interface SocketContextValue {
  socket: Socket;
  connected: boolean;
}

const SocketContext =
  createContext<SocketContextValue | null>(null);

export function SocketProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [socket] = useState(() => getSocket());

  const [connected, setConnected] =
    useState(socket.connected);

  useEffect(() => {
    const handleConnect = () => {
      console.log(
        "🟢 Socket connected:",
        socket.id,
      );

      setConnected(true);
    };

    const handleDisconnect = (
      reason: string,
    ) => {
      console.log(
        "🔴 Socket disconnected:",
        reason,
      );

      setConnected(false);
    };

    const handleConnectError = (
      error: Error,
    ) => {
      console.error(
        "❌ Socket connection error:",
        error.message,
      );

      setConnected(false);
    };

    socket.on(
      "connect",
      handleConnect,
    );

    socket.on(
      "disconnect",
      handleDisconnect,
    );

    socket.on(
      "connect_error",
      handleConnectError,
    );

    connectSocket();

    return () => {
      socket.off(
        "connect",
        handleConnect,
      );

      socket.off(
        "disconnect",
        handleDisconnect,
      );

      socket.off(
        "connect_error",
        handleConnectError,
      );

      disconnectSocket();
    };
  }, [socket]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context =
    useContext(SocketContext);

  if (!context) {
    throw new Error(
      "useSocket must be used inside SocketProvider",
    );
  }

  return context;
}