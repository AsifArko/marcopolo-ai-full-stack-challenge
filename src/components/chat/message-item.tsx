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

import React from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Copy,
  ThumbsUp,
  ThumbsDown,
  MoreHorizontal,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";

export interface Message {
  id: string;
  content: string;
  role: "user" | "assistant" | "system";
  timestamp: Date;
  status?: "sending" | "sent" | "delivered" | "failed";
  metadata?: {
    model?: string;
    tokens?: number;
    template?: string;
    sources?: Array<{
      title: string;
      url: string;
      snippet: string;
    }>;
  };
}

interface MessageItemProps {
  message: Message;
  isLast?: boolean;
  onCopy?: (content: string) => void;
  onLike?: (messageId: string) => void;
  onDislike?: (messageId: string) => void;
  className?: string;
}

export function MessageItem({
  message,
  isLast = false,
  onCopy,
  onLike,
  onDislike,
  className,
}: MessageItemProps) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";
  const isSystem = message.role === "system";

  const getStatusIcon = () => {
    switch (message.status) {
      case "sending":
        return <Clock className="h-3 w-3 text-muted-foreground" />;
      case "sent":
        return <Check className="h-3 w-3 text-muted-foreground" />;
      case "delivered":
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case "failed":
        return <AlertCircle className="h-3 w-3 text-red-500" />;
      default:
        return null;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(timestamp);
  };

  return (
    <div
      className={cn(
        "group flex gap-3 p-4 transition-colors hover:bg-muted/50",
        isUser && "flex-row-reverse",
        className
      )}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        <Avatar className="h-8 w-8">
          {isUser ? (
            <>
              <AvatarImage src="/user-avatar.png" alt="User" />
              <AvatarFallback>U</AvatarFallback>
            </>
          ) : isAssistant ? (
            <>
              <AvatarImage src="/assistant-avatar.png" alt="Assistant" />
              <AvatarFallback className="bg-primary text-primary-foreground">
                AI
              </AvatarFallback>
            </>
          ) : (
            <>
              <AvatarImage src="/system-avatar.png" alt="System" />
              <AvatarFallback className="bg-muted text-muted-foreground">
                S
              </AvatarFallback>
            </>
          )}
        </Avatar>
      </div>

      {/* Message Content */}
      <div className={cn("flex-1 space-y-2", isUser && "text-right")}>
        {/* Message Header */}
        <div className={cn("flex items-center gap-2", isUser && "justify-end")}>
          <span className="text-sm font-medium">
            {isUser ? "You" : isAssistant ? "Assistant" : "System"}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatTimestamp(message.timestamp)}
          </span>
          {message.status && (
            <div className="flex items-center gap-1">{getStatusIcon()}</div>
          )}
        </div>

        {/* Message Body */}
        <Card
          className={cn(
            "max-w-[80%] p-3",
            isUser && "ml-auto bg-primary text-primary-foreground",
            isAssistant && "bg-background",
            isSystem && "bg-muted"
          )}
        >
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              components={{
                code: ({ node, className, children, ...props }: any) => {
                  const isInline = !className?.includes("language-");
                  if (isInline) {
                    return (
                      <code
                        className="rounded bg-muted px-1 py-0.5 text-sm font-mono"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }
                  return (
                    <pre className="rounded-md bg-muted p-3 overflow-x-auto">
                      <code className={className} {...props}>
                        {children}
                      </code>
                    </pre>
                  );
                },
                p: ({ children }) => (
                  <p className="mb-2 last:mb-0">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="mb-2 list-disc list-inside">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-2 list-decimal list-inside">{children}</ol>
                ),
                li: ({ children }) => <li className="mb-1">{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-muted-foreground pl-4 italic">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse border border-border">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border border-border bg-muted px-3 py-2 text-left font-semibold">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border border-border px-3 py-2">{children}</td>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </Card>

        {/* Message Metadata */}
        {message.metadata && (
          <div className={cn("space-y-2", isUser && "text-right")}>
            {/* Model Info */}
            {message.metadata.model && (
              <Badge variant="outline" className="text-xs">
                {message.metadata.model}
              </Badge>
            )}

            {/* Token Count */}
            {message.metadata.tokens && (
              <Badge variant="secondary" className="text-xs">
                {message.metadata.tokens} tokens
              </Badge>
            )}

            {/* Sources */}
            {message.metadata.sources &&
              message.metadata.sources.length > 0 && (
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">
                    Sources:
                  </span>
                  {message.metadata.sources.map((source, index) => (
                    <div
                      key={index}
                      className="text-xs text-blue-600 hover:text-blue-800 cursor-pointer"
                    >
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {source.title}
                      </a>
                    </div>
                  ))}
                </div>
              )}
          </div>
        )}

        {/* Message Actions */}
        {isAssistant && (
          <div
            className={cn(
              "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
              isUser && "justify-end"
            )}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy?.(message.content)}
              className="h-8 w-8 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onLike?.(message.id)}
              className="h-8 w-8 p-0"
            >
              <ThumbsUp className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDislike?.(message.id)}
              className="h-8 w-8 p-0"
            >
              <ThumbsDown className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
