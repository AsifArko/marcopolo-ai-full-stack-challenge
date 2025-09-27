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
import { DashboardLayout, BreadcrumbPage } from "@/components/layout";
import { ChatArea } from "@/components/chat";
import { Message } from "@/components/chat/message-item";

export default function ChatPage() {
  // Sample initial messages for demonstration
  const initialMessages: Message[] = [
    {
      id: "welcome",
      content:
        "Hello! I'm your AI assistant for MarcoPolo. I can help you with:\n\n- **Campaign Generation**: Create marketing campaigns based on your data\n- **Data Analysis**: Analyze your connected data sources\n- **Strategy Planning**: Develop marketing strategies\n- **Content Creation**: Generate ad copy, emails, and social media content\n\nWhat would you like to work on today?",
      role: "assistant",
      timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
      status: "delivered",
      metadata: {
        model: "GPT-4",
        tokens: 45,
      },
    },
    {
      id: "user-1",
      content:
        "I want to create a summer sale campaign for my e-commerce store",
      role: "user",
      timestamp: new Date(Date.now() - 1000 * 60 * 3), // 3 minutes ago
      status: "delivered",
    },
    {
      id: "assistant-1",
      content:
        "Great! I'd be happy to help you create a summer sale campaign. To provide you with the most relevant and effective campaign, I'll need some information about your business:\n\n## **Business Information Needed:**\n\n1. **Product Categories**: What types of products do you sell?\n2. **Target Audience**: Who are your primary customers?\n3. **Previous Campaigns**: What has worked well in the past?\n4. **Budget Range**: What's your advertising budget?\n5. **Timeline**: When do you want to launch the campaign?\n\n## **Data Sources Available:**\n\nI can analyze data from your connected sources:\n- Google Analytics\n- Facebook Pixel\n- Shopify Analytics\n\nWould you like me to start by analyzing your existing data to understand your customer behavior and preferences?",
      role: "assistant",
      timestamp: new Date(Date.now() - 1000 * 60 * 2), // 2 minutes ago
      status: "delivered",
      metadata: {
        model: "GPT-4",
        tokens: 120,
        sources: [
          {
            title: "E-commerce Marketing Best Practices",
            url: "https://example.com/ecommerce-marketing",
            snippet:
              "Summer sale campaigns typically see 30% higher conversion rates",
          },
          {
            title: "Customer Segmentation Guide",
            url: "https://example.com/customer-segmentation",
            snippet:
              "Understanding your target audience is crucial for campaign success",
          },
        ],
      },
    },
  ];

  const handleSendMessage = async (message: string): Promise<void> => {
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          chatHistory: initialMessages,
          streaming: false,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to send message");
      }

      const data = await response.json();

      // Add the AI response to the messages
      if (data.message) {
        // This would typically be handled by the ChatArea component
        // For now, we'll just log it
        console.log("AI Response:", data.message);
      }
    } catch (error) {
      console.error("Error sending message to AI:", error);
      throw error;
    }
  };

  const handleLoadHistory = async (): Promise<Message[]> => {
    // Simulate loading more messages from history
    await new Promise((resolve) => setTimeout(resolve, 500));

    return [
      {
        id: "history-1",
        content: "This is a message from chat history",
        role: "user",
        timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
        status: "delivered",
      },
    ];
  };

  const handleSearch = (query: string) => {
    console.log("Searching for:", query);
  };

  const handleFilter = (filter: string) => {
    console.log("Filtering by:", filter);
  };

  return (
    <DashboardLayout>
      <BreadcrumbPage
        title="Chat Assistant"
        description="AI-powered conversation for campaign generation and marketing assistance"
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Chat", href: "/chat" },
        ]}
      />

      <div className="h-[calc(100vh-12rem)]">
        <ChatArea
          initialMessages={initialMessages}
          onSendMessage={handleSendMessage}
          onLoadHistory={handleLoadHistory}
          onSearch={handleSearch}
          onFilter={handleFilter}
        />
      </div>
    </DashboardLayout>
  );
}
