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

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { MessageList } from "./message-list";
import { InputArea } from "./input-area";
import { Message } from "./message-item";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  Filter,
  Settings,
  History,
  Plus,
  MessageSquare,
  Bot,
  User,
} from "lucide-react";

interface ChatAreaProps {
  className?: string;
  initialMessages?: Message[];
  onSendMessage?: (message: string) => Promise<void>;
  onLoadHistory?: () => Promise<Message[]>;
  onSearch?: (query: string) => void;
  onFilter?: (filter: string) => void;
}

export function ChatArea({
  className,
  initialMessages = [],
  onSendMessage,
  onLoadHistory,
  onSearch,
  onFilter,
}: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");

  // Initialize with welcome message if no messages
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: Message = {
        id: "welcome",
        content: "Hello! I'm your AI assistant. How can I help you today?",
        role: "assistant",
        timestamp: new Date(),
        status: "delivered",
        metadata: {
          model: "GPT-4",
          tokens: 15,
        },
      };
      setMessages([welcomeMessage]);
    }
  }, [messages.length]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content,
      role: "user",
      timestamp: new Date(),
      status: "sent",
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Call the provided onSendMessage function
      if (onSendMessage) {
        await onSendMessage(content);

        // The AI response will be handled by the parent component
        // For now, we'll simulate a response after the API call
        setTimeout(() => {
          const aiMessage: Message = {
            id: `ai-${Date.now()}`,
            content: `I received your message: "${content}". This is a simulated response while the AI integration is being completed.`,
            role: "assistant",
            timestamp: new Date(),
            status: "delivered",
            metadata: {
              model: "GPT-4",
              tokens: 25,
              sources: [
                {
                  title: "Example Source",
                  url: "https://example.com",
                  snippet: "This is an example source snippet",
                },
              ],
            },
          };
          setMessages((prev) => [...prev, aiMessage]);
          setIsTyping(false);
        }, 1500);
      } else {
        // Simulate AI response for demo
        setTimeout(() => {
          const aiMessage: Message = {
            id: `ai-${Date.now()}`,
            content: `I received your message: "${content}". This is a simulated response. In a real implementation, this would come from an AI service.`,
            role: "assistant",
            timestamp: new Date(),
            status: "delivered",
            metadata: {
              model: "GPT-4",
              tokens: 25,
              sources: [
                {
                  title: "Example Source",
                  url: "https://example.com",
                  snippet: "This is an example source snippet",
                },
              ],
            },
          };
          setMessages((prev) => [...prev, aiMessage]);
          setIsTyping(false);
        }, 1500);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setIsTyping(false);

      // Add error message
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        content:
          "Sorry, I encountered an error processing your message. Please try again.",
        role: "system",
        timestamp: new Date(),
        status: "failed",
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const handleLoadMore = async () => {
    if (onLoadHistory) {
      setIsLoading(true);
      try {
        const historyMessages = await onLoadHistory();
        setMessages((prev) => [...historyMessages, ...prev]);
      } catch (error) {
        console.error("Error loading history:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleRefresh = async () => {
    if (onLoadHistory) {
      setIsLoading(true);
      try {
        const historyMessages = await onLoadHistory();
        setMessages(historyMessages);
      } catch (error) {
        console.error("Error refreshing messages:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleFilter = (newFilter: string) => {
    setFilter(newFilter);
    onFilter?.(newFilter);
  };

  const filteredMessages = messages.filter((message) => {
    if (filter === "all") return true;
    if (filter === "user") return message.role === "user";
    if (filter === "assistant") return message.role === "assistant";
    if (filter === "system") return message.role === "system";
    return true;
  });

  const messageStats = {
    total: messages.length,
    user: messages.filter((m) => m.role === "user").length,
    assistant: messages.filter((m) => m.role === "assistant").length,
    system: messages.filter((m) => m.role === "system").length,
  };

  return (
    <div className={cn("flex flex-col h-full bg-background", className)}>
      {/* Chat Header */}
      <div className="border-b bg-background p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <MessageSquare className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Chat Assistant</h2>
              <p className="text-sm text-muted-foreground">
                AI-powered conversation
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {messageStats.total} messages
            </Badge>
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex items-center space-x-2 mt-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="flex items-center space-x-1">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "user" ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilter("user")}
            >
              <User className="h-3 w-3 mr-1" />
              User
            </Button>
            <Button
              variant={filter === "assistant" ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilter("assistant")}
            >
              <Bot className="h-3 w-3 mr-1" />
              AI
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <MessageList
          messages={filteredMessages}
          isLoading={isLoading}
          isTyping={isTyping}
          onLoadMore={handleLoadMore}
          onRefresh={handleRefresh}
        />
      </div>

      {/* Input Area */}
      <InputArea
        onSendMessage={handleSendMessage}
        isDisabled={isLoading || isTyping}
        placeholder="Type your message..."
      />
    </div>
  );
}
