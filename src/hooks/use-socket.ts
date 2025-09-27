/**
 * PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
 * 
 * Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
 * 
 * This software is proprietary and confidential. It is provided solely for 
 * evaluation purposes in connection with a coding challenge/technical assessment.
 * 
 * RESTRICTIONS:
 * - NO COMMERCIAL USE
 * - NO COPYING, MODIFICATION, OR DISTRIBUTION
 * - NO DERIVATIVE WORKS
 * - NO REVERSE ENGINEERING
 * 
 * By accessing this file, you agree to be bound by the terms of the LICENSE file.
 * Any unauthorized use is strictly prohibited and may result in legal action.
 */


"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import {
  ServerToClientEvents,
  ClientToServerEvents,
} from "@/lib/socket-server";

interface UseSocketReturn {
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
  isConnected: boolean;
  connectionError: string | null;
  emit: (event: string, data: any) => void;
  on: (event: string, callback: (...args: any[]) => void) => void;
  off: (event: string, callback: (...args: any[]) => void) => void;
  joinRoom: (room: string, userId: string) => void;
  leaveRoom: (room: string, userId: string) => void;
  reconnect: () => void;
}

export function useSocket(): UseSocketReturn {
  const [socket, setSocket] = useState<Socket<
    ServerToClientEvents,
    ClientToServerEvents
  > | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 1000; // Start with 1 second

  useEffect(() => {
    const initializeSocket = () => {
      try {
        const newSocket = io(
          process.env.NODE_ENV === "production"
            ? process.env.NEXT_PUBLIC_SOCKET_URL || ""
            : "http://localhost:3000",
          {
            path: "/api/socketio",
            transports: ["websocket", "polling"],
            timeout: 20000,
            forceNew: true,
          }
        );

        // Connection event handlers
        newSocket.on("connect", () => {
          console.log("Socket connected:", newSocket.id);
          setIsConnected(true);
          setConnectionError(null);
          reconnectAttemptsRef.current = 0;

          // Clear any pending reconnect timeout
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
          }
        });

        newSocket.on("disconnect", (reason) => {
          console.log("Socket disconnected:", reason);
          setIsConnected(false);

          // Only attempt reconnection for certain disconnect reasons
          if (reason === "io server disconnect") {
            // Server initiated disconnect, don't reconnect
            return;
          }

          // Attempt reconnection
          attemptReconnect();
        });

        newSocket.on("connect_error", (error) => {
          console.error("Socket connection error:", error);
          setConnectionError(error.message);
          setIsConnected(false);

          // Attempt reconnection
          attemptReconnect();
        });

        // Handle connection status updates
        newSocket.on("connection-status", (data) => {
          console.log("Connection status:", data.status);
          if (data.status === "connected") {
            setIsConnected(true);
            setConnectionError(null);
          } else {
            setIsConnected(false);
          }
        });

        setSocket(newSocket);

        return newSocket;
      } catch (error) {
        console.error("Failed to initialize socket:", error);
        setConnectionError(
          error instanceof Error ? error.message : "Failed to connect"
        );
        return null;
      }
    };

    const attemptReconnect = () => {
      if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
        console.log("Max reconnection attempts reached");
        setConnectionError("Unable to reconnect. Please refresh the page.");
        return;
      }

      reconnectAttemptsRef.current++;
      const delay =
        reconnectDelay * Math.pow(2, reconnectAttemptsRef.current - 1); // Exponential backoff

      console.log(
        `Attempting reconnection ${reconnectAttemptsRef.current}/${maxReconnectAttempts} in ${delay}ms`
      );

      reconnectTimeoutRef.current = setTimeout(() => {
        if (socket) {
          socket.connect();
        } else {
          initializeSocket();
        }
      }, delay);
    };

    const newSocket = initializeSocket();

    // Cleanup function
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, []);

  const emit = (event: string, data: any) => {
    if (socket && isConnected) {
      (socket as any).emit(event, data);
    } else {
      console.warn("Socket not connected, cannot emit event:", event);
    }
  };

  const on = (event: string, callback: (...args: any[]) => void) => {
    if (socket) {
      (socket as any).on(event, callback);
    }
  };

  const off = (event: string, callback: (...args: any[]) => void) => {
    if (socket) {
      (socket as any).off(event, callback);
    }
  };

  const joinRoom = (room: string, userId: string) => {
    emit("join-room", { room, userId });
  };

  const leaveRoom = (room: string, userId: string) => {
    emit("leave-room", { room, userId });
  };

  const reconnect = () => {
    if (socket) {
      socket.connect();
    }
  };

  return {
    socket,
    isConnected,
    connectionError,
    emit,
    on,
    off,
    joinRoom,
    leaveRoom,
    reconnect,
  };
}
