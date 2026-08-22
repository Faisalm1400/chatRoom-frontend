"use client";

import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";

import {
  connectSocket,
} from "@/lib/socket";

export function useSocket() {
  const [socket, setSocket] =
    useState<Socket | null>(null);

  useEffect(() => {
    const socketInstance = connectSocket();

    if (!socketInstance) {
      return;
    }

    const handleConnect = () => {
      console.log(
        "Socket connected:",
        socketInstance.id,
      );

      setSocket(socketInstance);
    };

    const handleDisconnect = (
      reason: string,
    ) => {
      console.log(
        "Socket disconnected:",
        reason,
      );

      setSocket(null);
    };

    const handleConnectError = (
      error: Error,
    ) => {
      console.error(
        "Socket connection error:",
        error.message,
      );
    };

    socketInstance.on(
      "connect",
      handleConnect,
    );

    socketInstance.on(
      "disconnect",
      handleDisconnect,
    );

    socketInstance.on(
      "connect_error",
      handleConnectError,
    );

    return () => {
      socketInstance.off(
        "connect",
        handleConnect,
      );

      socketInstance.off(
        "disconnect",
        handleDisconnect,
      );

      socketInstance.off(
        "connect_error",
        handleConnectError,
      );
    };
  }, []);

  return socket;
}