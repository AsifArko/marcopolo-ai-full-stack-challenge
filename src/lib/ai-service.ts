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

import OpenAI from "openai";
import { Message } from "@/components/chat/message-item";

// AI Service Configuration
export interface AIConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  enableStreaming: boolean;
  enableCaching: boolean;
  rateLimitPerMinute: number;
}

export interface AIUsageStats {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  requestsThisMinute: number;
  lastRequestTime: Date;
}

export interface AIResponse {
  content: string;
  model: string;
  tokens: number;
  finishReason: string;
  sources?: Array<{
    title: string;
    url: string;
    snippet: string;
  }>;
}

export interface AIError {
  code: string;
  message: string;
  details?: any;
}

// Default AI Configuration
const DEFAULT_CONFIG: AIConfig = {
  model: "gpt-4",
  temperature: 0.7,
  maxTokens: 2000,
  systemPrompt: `You are MarcoPolo, an AI marketing assistant specialized in creating data-driven marketing campaigns. 

Your capabilities include:
- Analyzing marketing data from connected sources (Google Tag Manager, Facebook Pixel, Shopify)
- Generating targeted marketing campaigns
- Creating ad copy, email content, and social media posts
- Providing strategic marketing advice
- Optimizing campaigns based on performance data

Always provide actionable, data-driven recommendations. When suggesting campaigns, consider:
- Target audience segmentation
- Channel-specific optimization
- Budget allocation
- Timeline and scheduling
- Performance metrics and KPIs

Be concise but comprehensive in your responses.`,
  enableStreaming: true,
  enableCaching: true,
  rateLimitPerMinute: 30,
};

interface CacheEntry {
  response: AIResponse;
  timestamp: Date;
  hash: string;
}

class AIService {
  private openai: OpenAI | null = null;
  private config: AIConfig;
  private usageStats: AIUsageStats;
  private requestQueue: Array<() => Promise<void>> = [];
  private isProcessingQueue = false;
  private cache: Map<string, CacheEntry> = new Map();
  private maxCacheSize = 100;
  private cacheExpiryMinutes = 60;

  constructor(config: Partial<AIConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.usageStats = {
      totalRequests: 0,
      totalTokens: 0,
      totalCost: 0,
      requestsThisMinute: 0,
      lastRequestTime: new Date(),
    };

    this.initializeOpenAI();
  }

  private initializeOpenAI(): void {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      console.warn("OpenAI API key not found. AI features will be disabled.");
      return;
    }

    try {
      this.openai = new OpenAI({
        apiKey,
        timeout: 30000, // 30 seconds
      });
    } catch (error) {
      console.error("Failed to initialize OpenAI client:", error);
    }
  }

  private async checkRateLimit(): Promise<boolean> {
    const now = new Date();
    const timeDiff = now.getTime() - this.usageStats.lastRequestTime.getTime();

    // Reset counter if more than a minute has passed
    if (timeDiff > 60000) {
      this.usageStats.requestsThisMinute = 0;
    }

    return this.usageStats.requestsThisMinute < this.config.rateLimitPerMinute;
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.requestQueue.length === 0) {
      return;
    }

    this.isProcessingQueue = true;

    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift();
      if (request) {
        try {
          await request();
        } catch (error) {
          console.error("Error processing AI request:", error);
        }
      }
    }

    this.isProcessingQueue = false;
  }

  private async queueRequest<T>(requestFn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push(async () => {
        try {
          const result = await requestFn();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });

      this.processQueue();
    });
  }

  private calculateCost(tokens: number, model: string): number {
    // Approximate cost calculation (as of 2024)
    const costPerToken = {
      "gpt-4": 0.00003, // $0.03 per 1K tokens
      "gpt-3.5-turbo": 0.000002, // $0.002 per 1K tokens
    };

    return (
      tokens *
      (costPerToken[model as keyof typeof costPerToken] ||
        costPerToken["gpt-4"])
    );
  }

  private generateCacheKey(
    userMessage: string,
    chatHistory: Message[]
  ): string {
    // Create a hash of the user message and recent chat history
    const recentHistory = chatHistory.slice(-5); // Only use last 5 messages for cache key
    const keyData = {
      message: userMessage,
      history: recentHistory.map((m) => ({ role: m.role, content: m.content })),
      model: this.config.model,
      temperature: this.config.temperature,
    };

    return Buffer.from(JSON.stringify(keyData)).toString("base64");
  }

  private getCachedResponse(cacheKey: string): AIResponse | null {
    if (!this.config.enableCaching) {
      return null;
    }

    const entry = this.cache.get(cacheKey);
    if (!entry) {
      return null;
    }

    // Check if cache entry is expired
    const now = new Date();
    const expiryTime = new Date(
      entry.timestamp.getTime() + this.cacheExpiryMinutes * 60 * 1000
    );

    if (now > expiryTime) {
      this.cache.delete(cacheKey);
      return null;
    }

    return entry.response;
  }

  private setCachedResponse(cacheKey: string, response: AIResponse): void {
    if (!this.config.enableCaching) {
      return;
    }

    // Clean up expired entries
    this.cleanupExpiredCache();

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxCacheSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(cacheKey, {
      response,
      timestamp: new Date(),
      hash: cacheKey,
    });
  }

  private cleanupExpiredCache(): void {
    const now = new Date();
    const expiredKeys: string[] = [];

    this.cache.forEach((entry, key) => {
      const expiryTime = new Date(
        entry.timestamp.getTime() + this.cacheExpiryMinutes * 60 * 1000
      );
      if (now > expiryTime) {
        expiredKeys.push(key);
      }
    });

    expiredKeys.forEach((key) => this.cache.delete(key));
  }

  private formatMessages(
    chatHistory: Message[]
  ): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: this.config.systemPrompt,
      },
    ];

    // Add chat history (last 10 messages to stay within token limits)
    const recentMessages = chatHistory.slice(-10);

    for (const message of recentMessages) {
      messages.push({
        role: message.role as "user" | "assistant" | "system",
        content: message.content,
      });
    }

    return messages;
  }

  async generateResponse(
    userMessage: string,
    chatHistory: Message[] = []
  ): Promise<AIResponse> {
    if (!this.openai) {
      throw new AIError({
        code: "AI_SERVICE_DISABLED",
        message:
          "AI service is not available. Please check your OpenAI API key.",
      });
    }

    // Check cache first
    const cacheKey = this.generateCacheKey(userMessage, chatHistory);
    const cachedResponse = this.getCachedResponse(cacheKey);
    if (cachedResponse) {
      console.log("Returning cached AI response");
      return cachedResponse;
    }

    // Check rate limit
    if (!(await this.checkRateLimit())) {
      throw new AIError({
        code: "RATE_LIMIT_EXCEEDED",
        message:
          "Rate limit exceeded. Please wait before making another request.",
      });
    }

    return this.queueRequest(async () => {
      try {
        const messages = this.formatMessages(chatHistory);

        // Add the new user message
        messages.push({
          role: "user",
          content: userMessage,
        });

        const completion = await this.openai!.chat.completions.create({
          model: this.config.model,
          messages,
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens,
          stream: false,
        });

        const response = completion.choices[0];
        if (!response?.message?.content) {
          throw new AIError({
            code: "INVALID_RESPONSE",
            message: "AI service returned an empty response.",
          });
        }

        // Update usage stats
        const tokens = completion.usage?.total_tokens || 0;
        this.usageStats.totalRequests++;
        this.usageStats.totalTokens += tokens;
        this.usageStats.totalCost += this.calculateCost(
          tokens,
          this.config.model
        );
        this.usageStats.requestsThisMinute++;
        this.usageStats.lastRequestTime = new Date();

        const aiResponse = {
          content: response.message.content,
          model: this.config.model,
          tokens,
          finishReason: response.finish_reason || "stop",
        };

        // Cache the response
        this.setCachedResponse(cacheKey, aiResponse);

        return aiResponse;
      } catch (error: any) {
        console.error("AI service error:", error);

        if (error.code === "rate_limit_exceeded") {
          throw new AIError({
            code: "RATE_LIMIT_EXCEEDED",
            message: "OpenAI rate limit exceeded. Please try again later.",
            details: error,
          });
        }

        throw new AIError({
          code: "AI_SERVICE_ERROR",
          message: "Failed to generate AI response. Please try again.",
          details: error,
        });
      }
    });
  }

  async generateStreamingResponse(
    userMessage: string,
    chatHistory: Message[] = [],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    if (!this.openai) {
      throw new AIError({
        code: "AI_SERVICE_DISABLED",
        message:
          "AI service is not available. Please check your OpenAI API key.",
      });
    }

    if (!this.config.enableStreaming) {
      // Fallback to non-streaming
      const response = await this.generateResponse(userMessage, chatHistory);
      onChunk(response.content);
      return;
    }

    return this.queueRequest(async () => {
      try {
        const messages = this.formatMessages(chatHistory);
        messages.push({
          role: "user",
          content: userMessage,
        });

        const stream = await this.openai!.chat.completions.create({
          model: this.config.model,
          messages,
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens,
          stream: true,
        });

        let fullContent = "";
        let totalTokens = 0;

        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            fullContent += content;
            onChunk(content);
          }

          if (chunk.usage?.total_tokens) {
            totalTokens = chunk.usage.total_tokens;
          }
        }

        // Update usage stats
        this.usageStats.totalRequests++;
        this.usageStats.totalTokens += totalTokens;
        this.usageStats.totalCost += this.calculateCost(
          totalTokens,
          this.config.model
        );
        this.usageStats.requestsThisMinute++;
        this.usageStats.lastRequestTime = new Date();
      } catch (error: any) {
        console.error("AI streaming error:", error);
        throw new AIError({
          code: "STREAMING_ERROR",
          message: "Failed to stream AI response. Please try again.",
          details: error,
        });
      }
    });
  }

  updateConfig(newConfig: Partial<AIConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): AIConfig {
    return { ...this.config };
  }

  getUsageStats(): AIUsageStats {
    return { ...this.usageStats };
  }

  resetUsageStats(): void {
    this.usageStats = {
      totalRequests: 0,
      totalTokens: 0,
      totalCost: 0,
      requestsThisMinute: 0,
      lastRequestTime: new Date(),
    };
  }

  isAvailable(): boolean {
    return this.openai !== null;
  }

  getCacheStats(): { size: number; maxSize: number; expiryMinutes: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxCacheSize,
      expiryMinutes: this.cacheExpiryMinutes,
    };
  }

  clearCache(): void {
    this.cache.clear();
  }

  updateCacheConfig(maxSize: number, expiryMinutes: number): void {
    this.maxCacheSize = maxSize;
    this.cacheExpiryMinutes = expiryMinutes;

    // Clean up if new max size is smaller
    if (this.cache.size > maxSize) {
      const entries = Array.from(this.cache.entries());
      entries.slice(0, this.cache.size - maxSize).forEach(([key]) => {
        this.cache.delete(key);
      });
    }
  }
}

// Export singleton instance
export const aiService = new AIService();

// Export error class
export class AIError extends Error {
  constructor(public error: { code: string; message: string; details?: any }) {
    super(error.message);
    this.name = "AIError";
  }
}
