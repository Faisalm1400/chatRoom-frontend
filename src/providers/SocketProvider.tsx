"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Socket } from "socket.io-client";

import { useAuth } from "@/providers/AuthProvider";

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
  const { user, loading } = useAuth();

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
    };
  }, [socket]);

  /**
   * Connect / disconnect based on
   * authentication state.
   */
  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      disconnectSocket();
      return;
    }

    connectSocket();
  }, [user, loading]);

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