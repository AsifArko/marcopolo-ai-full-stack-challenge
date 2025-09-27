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

import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSocket } from "@/hooks/use-socket";

interface StreamingMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  timestamp: Date;
}

interface StreamingChatProps {
  sessionId?: string;
  onMessageComplete?: (message: StreamingMessage) => void;
}

export function StreamingChat({
  sessionId,
  onMessageComplete,
}: StreamingChatProps) {
  const [messages, setMessages] = useState<StreamingMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStreamingMessage, setCurrentStreamingMessage] =
    useState<string>("");
  const [currentMessageId, setCurrentMessageId] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { socket, isConnected, connectionError, emit, on, off } = useSocket();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentStreamingMessage]);

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    const handleChunk = (data: { chunk: string; messageId: string }) => {
      if (data.messageId === currentMessageId) {
        setCurrentStreamingMessage((prev) => prev + data.chunk);
      }
    };

    const handleComplete = (data: {
      messageId: string;
      fullResponse: string;
    }) => {
      if (data.messageId === currentMessageId) {
        setIsStreaming(false);

        // Add the complete message to messages array
        const newMessage: StreamingMessage = {
          id: data.messageId,
          role: "assistant",
          content: data.fullResponse,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, newMessage]);
        setCurrentStreamingMessage("");
        setCurrentMessageId("");

        if (onMessageComplete) {
          onMessageComplete(newMessage);
        }
      }
    };

    const handleError = (data: { error: string; messageId: string }) => {
      if (data.messageId === currentMessageId) {
        setIsStreaming(false);
        setCurrentStreamingMessage("");
        setCurrentMessageId("");

        // Add error message
        const errorMessage: StreamingMessage = {
          id: data.messageId,
          role: "assistant",
          content: `Error: ${data.error}`,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, errorMessage]);
      }
    };

    on("ai-response-chunk", handleChunk);
    on("ai-response-complete", handleComplete);
    on("ai-response-error", handleError);

    return () => {
      off("ai-response-chunk", handleChunk);
      off("ai-response-complete", handleComplete);
      off("ai-response-error", handleError);
    };
  }, [socket, currentMessageId, on, off, onMessageComplete]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !isConnected || isStreaming) return;

    const messageId = `msg_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Add user message immediately
    const userMessage: StreamingMessage = {
      id: messageId,
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsStreaming(true);
    setCurrentMessageId(messageId);
    setCurrentStreamingMessage("");

    // Send request to server
    emit("ai-chat-request", {
      message: inputMessage,
      sessionId,
      messageId,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Connection Status */}
      <div className="mb-4">
        <div className="flex items-center space-x-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-green-500" : "bg-red-500"
            }`}
          />
          <span className="text-sm text-gray-600">
            {isConnected ? "Connected" : "Disconnected"}
          </span>
          {connectionError && (
            <Badge variant="destructive" className="text-xs">
              {connectionError}
            </Badge>
          )}
        </div>
      </div>

      {/* Messages */}
      <Card className="flex-1 mb-4">
        <CardHeader>
          <CardTitle>AI Chat</CardTitle>
          <CardDescription>
            Real-time streaming conversation with AI
          </CardDescription>
        </CardHeader>
        <CardContent className="h-96 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.role === "user"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <div className="text-sm">{message.content}</div>
                  <div
                    className={`text-xs mt-1 ${
                      message.role === "user"
                        ? "text-blue-100"
                        : "text-gray-500"
                    }`}
                  >
                    {formatTimestamp(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {/* Streaming message */}
            {isStreaming && currentStreamingMessage && (
              <div className="flex justify-start">
                <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-gray-100 text-gray-900">
                  <div className="text-sm">
                    {currentStreamingMessage}
                    <span className="animate-pulse">|</span>
                  </div>
                  <div className="text-xs mt-1 text-gray-500">
                    {formatTimestamp(new Date())} • Streaming...
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </CardContent>
      </Card>

      {/* Input */}
      <div className="flex space-x-2">
        <textarea
          className="flex-1 p-3 border rounded-lg resize-none"
          rows={2}
          placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={!isConnected || isStreaming}
        />
        <Button
          onClick={handleSendMessage}
          disabled={!inputMessage.trim() || !isConnected || isStreaming}
          className="self-end"
        >
          {isStreaming ? "Sending..." : "Send"}
        </Button>
      </div>

      {/* Streaming indicator */}
      {isStreaming && (
        <div className="mt-2 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
            <span>AI is thinking...</span>
          </div>
        </div>
      )}
    </div>
  );
}
