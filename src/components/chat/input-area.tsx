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

import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Paperclip,
  Mic,
  MicOff,
  Square,
  Smile,
  MoreHorizontal,
  X,
} from "lucide-react";

interface InputAreaProps {
  onSendMessage: (message: string) => void;
  onAttachFile?: (file: File) => void;
  isDisabled?: boolean;
  isRecording?: boolean;
  onStartRecording?: () => void;
  onStopRecording?: () => void;
  placeholder?: string;
  className?: string;
}

export function InputArea({
  onSendMessage,
  onAttachFile,
  isDisabled = false,
  isRecording = false,
  onStartRecording,
  onStopRecording,
  placeholder = "Type your message...",
  className,
}: InputAreaProps) {
  const [message, setMessage] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isDisabled) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAttachFile) {
      onAttachFile(file);
    }
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = () => {
    setIsComposing(false);
  };

  const canSend = message.trim().length > 0 && !isDisabled && !isComposing;

  return (
    <div className={cn("border-t bg-background", className)}>
      {/* Recording Indicator */}
      {isRecording && (
        <div className="flex items-center justify-center gap-2 p-2 bg-red-50 dark:bg-red-950 border-b">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-sm text-red-700 dark:text-red-300">
              Recording...
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onStopRecording}
            className="h-6 px-2 text-red-700 dark:text-red-300"
          >
            <Square className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Attached Files */}
      <div className="p-2 border-b">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Attachments:</span>
          <Badge variant="secondary" className="text-xs">
            No files attached
          </Badge>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-4">
        <div className="flex items-end gap-2">
          {/* File Upload Button */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={isDisabled}
            className="h-10 w-10"
          >
            <Paperclip className="h-4 w-4" />
          </Button>

          {/* Message Input */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              placeholder={placeholder}
              disabled={isDisabled}
              className={cn(
                "w-full min-h-[40px] max-h-[120px] px-3 py-2 border rounded-md resize-none",
                "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "placeholder:text-muted-foreground"
              )}
              rows={1}
            />

            {/* Character Count */}
            {message.length > 0 && (
              <div className="absolute bottom-1 right-2 text-xs text-muted-foreground">
                {message.length}
              </div>
            )}
          </div>

          {/* Voice Recording Button */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={isRecording ? onStopRecording : onStartRecording}
            disabled={isDisabled}
            className={cn(
              "h-10 w-10",
              isRecording && "text-red-500 hover:text-red-600"
            )}
          >
            {isRecording ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>

          {/* Send Button */}
          <Button
            type="submit"
            size="icon"
            disabled={!canSend}
            className="h-10 w-10"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {/* Input Actions */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isDisabled}
              className="h-8 w-8 p-0"
            >
              <Smile className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isDisabled}
              className="h-8 w-8 p-0"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>

          <div className="text-xs text-muted-foreground">
            Press Enter to send, Shift+Enter for new line
          </div>
        </div>
      </form>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx,.txt"
      />
    </div>
  );
}
