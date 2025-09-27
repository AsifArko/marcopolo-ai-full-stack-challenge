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


import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { aiService, AIError } from "@/lib/ai-service";
import {
  selectPromptTemplate,
  processPromptTemplate,
  PromptContext,
} from "@/lib/ai-prompts";
import { Message } from "@/components/chat/message-item";

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { message, chatHistory = [], streaming = false } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Check if AI service is available
    if (!aiService.isAvailable()) {
      return NextResponse.json(
        {
          error:
            "AI service is not available. Please check your OpenAI API key.",
        },
        { status: 503 }
      );
    }

    // Create prompt context
    const context: PromptContext = {
      userMessage: message,
      chatHistory,
      dataSources: [], // TODO: Get from database
      userProfile: {
        businessType: "E-commerce", // TODO: Get from user profile
        industry: "Retail", // TODO: Get from user profile
        targetAudience: "General consumers", // TODO: Get from user profile
        budget: "Medium", // TODO: Get from user profile
        goals: ["Increase sales", "Brand awareness"], // TODO: Get from user profile
      },
    };

    // Select appropriate prompt template
    const templateId = selectPromptTemplate(message, chatHistory, context);
    const systemPrompt = processPromptTemplate(templateId, context);

    // Update AI service config with the selected prompt
    aiService.updateConfig({ systemPrompt });

    if (streaming) {
      // Handle streaming response
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            await aiService.generateStreamingResponse(
              message,
              chatHistory,
              (chunk: string) => {
                const data = JSON.stringify({ chunk, type: "chunk" });
                controller.enqueue(encoder.encode(`data: ${data}\n\n`));
              }
            );

            // Send completion signal
            const completionData = JSON.stringify({ type: "done" });
            controller.enqueue(encoder.encode(`data: ${completionData}\n\n`));
            controller.close();
          } catch (error) {
            console.error("Streaming error:", error);
            const errorData = JSON.stringify({
              type: "error",
              error:
                error instanceof AIError
                  ? error.error.message
                  : "Unknown error",
            });
            controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    } else {
      // Handle non-streaming response
      const response = await aiService.generateResponse(message, chatHistory);

      // Create AI message
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        content: response.content,
        role: "assistant",
        timestamp: new Date(),
        status: "delivered",
        metadata: {
          model: response.model,
          tokens: response.tokens,
          template: templateId,
          sources: response.sources,
        },
      };

      return NextResponse.json({
        message: aiMessage,
        usage: aiService.getUsageStats(),
      });
    }
  } catch (error) {
    console.error("AI API error:", error);

    if (error instanceof AIError) {
      return NextResponse.json(
        { error: error.error.message, code: error.error.code },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET endpoint for AI service status and configuration
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const config = aiService.getConfig();
    const usageStats = aiService.getUsageStats();
    const isAvailable = aiService.isAvailable();

    return NextResponse.json({
      available: isAvailable,
      config: {
        model: config.model,
        temperature: config.temperature,
        maxTokens: config.maxTokens,
        enableStreaming: config.enableStreaming,
        enableCaching: config.enableCaching,
        rateLimitPerMinute: config.rateLimitPerMinute,
      },
      usage: usageStats,
    });
  } catch (error) {
    console.error("AI status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
