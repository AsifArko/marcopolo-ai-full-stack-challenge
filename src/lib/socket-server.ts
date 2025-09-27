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


import { Server as SocketIOServer } from "socket.io";
import { NextApiRequest, NextApiResponse } from "next";
import { Server as NetServer } from "http";
import { Socket as NetSocket } from "net";

interface SocketServer extends NetServer {
  io?: SocketIOServer | undefined;
}

interface SocketWithIO extends NetSocket {
  server: SocketServer;
}

interface NextApiResponseWithSocket extends NextApiResponse {
  socket: SocketWithIO;
}

// Socket.io event types
export interface ServerToClientEvents {
  // AI Chat streaming events
  "ai-response-chunk": (data: { chunk: string; messageId: string }) => void;
  "ai-response-complete": (data: {
    messageId: string;
    fullResponse: string;
  }) => void;
  "ai-response-error": (data: { error: string; messageId: string }) => void;

  // Campaign generation streaming events
  "campaign-generation-progress": (data: {
    step: string;
    progress: number;
    campaignId: string;
    details?: string;
  }) => void;
  "campaign-generation-complete": (data: {
    campaignId: string;
    campaign: any;
    previews: any[];
  }) => void;
  "campaign-generation-error": (data: {
    error: string;
    campaignId: string;
  }) => void;

  // Data source sync events
  "data-sync-progress": (data: {
    connectionId: string;
    progress: number;
    recordsProcessed: number;
  }) => void;
  "data-sync-complete": (data: {
    connectionId: string;
    recordsProcessed: number;
  }) => void;
  "data-sync-error": (data: { connectionId: string; error: string }) => void;

  // Analytics events
  "analytics-metric-update": (data: {
    campaignId?: string;
    connectionId?: string;
    metric: {
      name: string;
      value: number;
      change: number;
      trend: "up" | "down" | "stable";
      timestamp: Date;
    };
  }) => void;
  "analytics-streaming-start": (data: {
    campaignId?: string;
    connectionId?: string;
  }) => void;
  "analytics-streaming-end": (data: {
    campaignId?: string;
    connectionId?: string;
  }) => void;

  // General events
  "connection-status": (data: { status: "connected" | "disconnected" }) => void;
  notification: (data: {
    type: "info" | "success" | "warning" | "error";
    title: string;
    message: string;
  }) => void;
  pong: () => void;
}

export interface ClientToServerEvents {
  // AI Chat events
  "ai-chat-request": (data: {
    message: string;
    sessionId?: string;
    messageId: string;
  }) => void;

  // Campaign generation events
  "campaign-generation-request": (data: {
    prompt: string;
    templateId?: string;
    campaignId: string;
  }) => void;

  // Data source events
  "data-sync-request": (data: { connectionId: string }) => void;

  // General events
  "join-room": (data: { room: string; userId: string }) => void;
  "leave-room": (data: { room: string; userId: string }) => void;
  ping: () => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId?: string;
  sessionId?: string;
  rooms: Set<string>;
}

// Socket.io server configuration
export const socketIOHandler = (
  req: NextApiRequest,
  res: NextApiResponseWithSocket
) => {
  if (res.socket.server.io) {
    console.log("Socket.io server already running");
    res.end();
    return;
  }

  console.log("Initializing Socket.io server...");

  const io = new SocketIOServer<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(res.socket.server, {
    path: "/api/socketio",
    addTrailingSlash: false,
    cors: {
      origin:
        process.env.NODE_ENV === "production"
          ? process.env.NEXTAUTH_URL
          : "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  res.socket.server.io = io;

  // Connection handling
  io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Initialize socket data
    socket.data.rooms = new Set();

    // Handle AI chat requests
    socket.on("ai-chat-request", async (data) => {
      try {
        const { message, sessionId, messageId } = data;

        // Validate user authentication (in real app, verify JWT token)
        if (!socket.data.userId) {
          socket.emit("ai-response-error", {
            error: "Authentication required",
            messageId,
          });
          return;
        }

        // Import AI service dynamically to avoid circular dependencies
        const { aiService } = await import("@/lib/ai-service");

        // Generate streaming response
        await aiService.generateStreamingResponse(
          message,
          [], // chat history would be loaded from session
          (chunk: string) => {
            socket.emit("ai-response-chunk", {
              chunk,
              messageId,
            });
          }
        );

        // Emit completion event
        socket.emit("ai-response-complete", {
          messageId,
          fullResponse: message, // In real implementation, this would be the full response
        });
      } catch (error) {
        console.error("AI chat request error:", error);
        socket.emit("ai-response-error", {
          error: error instanceof Error ? error.message : "Unknown error",
          messageId: data.messageId,
        });
      }
    });

    // Handle campaign generation requests
    socket.on("campaign-generation-request", async (data) => {
      try {
        const { prompt, templateId, campaignId } = data;

        if (!socket.data.userId) {
          socket.emit("campaign-generation-error", {
            error: "Authentication required",
            campaignId,
          });
          return;
        }

        // Import campaign service dynamically
        const { CampaignService } = await import("@/lib/campaign-service");

        // Emit progress updates
        socket.emit("campaign-generation-progress", {
          step: "Analyzing requirements",
          progress: 10,
          campaignId,
          details: "Processing your campaign request...",
        });

        socket.emit("campaign-generation-progress", {
          step: "Generating campaign",
          progress: 50,
          campaignId,
          details: "Creating campaign strategy...",
        });

        // Generate campaign (simplified for streaming demo)
        const campaignData = {
          type: "multi-channel",
          description: "Generated campaign",
          objectives: ["Increase sales"],
          targetAudience: {
            demographics: {},
            psychographics: {},
            technographics: {},
            customSegments: [],
          },
          channels: [],
          content: {
            keyMessages: [],
            tone: "professional",
            brandVoice: "friendly",
            creativeDirection: "",
            contentPillars: [],
            assetRequirements: [],
          },
          budget: {
            total: 5000,
            currency: "USD",
            allocation: [],
            constraints: [],
          },
          timeline: { phases: [], milestones: [], dependencies: [] },
          metrics: {
            primary: [],
            secondary: [],
            custom: [],
            reporting: {
              frequency: "daily",
              recipients: [],
              format: "dashboard",
              alerts: [],
            },
          },
          generationContext: {},
          customizations: [],
        };

        socket.emit("campaign-generation-progress", {
          step: "Creating previews",
          progress: 80,
          campaignId,
          details: "Generating campaign previews...",
        });

        socket.emit("campaign-generation-progress", {
          step: "Finalizing",
          progress: 100,
          campaignId,
          details: "Campaign generation complete!",
        });

        // Emit completion
        socket.emit("campaign-generation-complete", {
          campaignId,
          campaign: { id: campaignId, data: campaignData },
          previews: [],
        });
      } catch (error) {
        console.error("Campaign generation error:", error);
        socket.emit("campaign-generation-error", {
          error: error instanceof Error ? error.message : "Unknown error",
          campaignId: data.campaignId,
        });
      }
    });

    // Handle data sync requests
    socket.on("data-sync-request", async (data) => {
      try {
        const { connectionId } = data;

        if (!socket.data.userId) {
          socket.emit("data-sync-error", {
            connectionId,
            error: "Authentication required",
          });
          return;
        }

        // Import data source service dynamically
        const { DataSourceService } = await import("@/lib/data-source-service");

        // Simulate sync progress
        for (let i = 0; i <= 100; i += 10) {
          socket.emit("data-sync-progress", {
            connectionId,
            progress: i,
            recordsProcessed: Math.floor(i * 10),
          });

          // Simulate processing time
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        socket.emit("data-sync-complete", {
          connectionId,
          recordsProcessed: 1000,
        });
      } catch (error) {
        console.error("Data sync error:", error);
        socket.emit("data-sync-error", {
          connectionId: data.connectionId,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    });

    // Handle room management
    socket.on("join-room", (data) => {
      const { room, userId } = data;
      socket.join(room);
      socket.data.rooms.add(room);
      socket.data.userId = userId;
      console.log(`User ${userId} joined room ${room}`);
    });

    socket.on("leave-room", (data) => {
      const { room } = data;
      socket.leave(room);
      socket.data.rooms.delete(room);
      console.log(`User left room ${room}`);
    });

    // Handle ping/pong for connection health
    socket.on("ping", () => {
      socket.emit("pong");
    });

    // Handle disconnection
    socket.on("disconnect", (reason) => {
      console.log(`Client disconnected: ${socket.id}, reason: ${reason}`);
      socket.data.rooms.clear();
    });

    // Send connection status
    socket.emit("connection-status", { status: "connected" });
  });

  res.end();
};

export default socketIOHandler;
