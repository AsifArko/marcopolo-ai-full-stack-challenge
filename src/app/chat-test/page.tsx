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

import React, { useState } from "react";
import {
  DashboardLayout,
  BreadcrumbPage,
  ContentSection,
} from "@/components/layout";
import { ChatArea } from "@/components/chat";
import { Message } from "@/components/chat/message-item";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MessageSquare,
  Bot,
  User,
  Settings,
  Search,
  Filter,
  Send,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Check,
  CheckCheck,
  AlertCircle,
} from "lucide-react";

export default function ChatTestPage() {
  const [activeTab, setActiveTab] = useState("demo");

  // Sample messages for different scenarios
  const sampleMessages: Message[] = [
    {
      id: "demo-1",
      content:
        "Hello! This is a **demo** of the chat interface. Here are some features:\n\n- **Markdown support** for rich text\n- **Code blocks** with syntax highlighting\n- **Message status** indicators\n- **Search and filtering**\n- **Typing indicators**\n- **Message actions** (copy, like, dislike)\n\nTry sending a message to see it in action!",
      role: "assistant",
      timestamp: new Date(),
      status: "delivered",
      metadata: {
        model: "GPT-4",
        tokens: 45,
        sources: [
          {
            title: "Chat Interface Documentation",
            url: "https://example.com/docs",
            snippet: "Comprehensive guide to chat features",
          },
        ],
      },
    },
    {
      id: "demo-2",
      content: "Can you help me create a marketing campaign?",
      role: "user",
      timestamp: new Date(Date.now() - 1000 * 60 * 2),
      status: "delivered",
    },
    {
      id: "demo-3",
      content:
        'Absolutely! I can help you create a marketing campaign. Here\'s what I can do:\n\n```javascript\n// Example campaign configuration\nconst campaign = {\n  name: "Summer Sale 2024",\n  budget: 5000,\n  duration: "2 weeks",\n  channels: ["email", "social", "ads"]\n};\n```\n\n## Campaign Types Available:\n\n1. **Email Marketing**\n2. **Social Media**\n3. **Paid Advertising**\n4. **Content Marketing**\n\nWhat type of campaign are you interested in?',
      role: "assistant",
      timestamp: new Date(Date.now() - 1000 * 60 * 1),
      status: "delivered",
      metadata: {
        model: "GPT-4",
        tokens: 85,
      },
    },
  ];

  const handleSendMessage = async (message: string): Promise<void> => {
    console.log("Demo: Sending message:", message);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
  };

  const handleLoadHistory = async (): Promise<Message[]> => {
    console.log("Demo: Loading history");
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [];
  };

  const handleSearch = (query: string) => {
    console.log("Demo: Searching for:", query);
  };

  const handleFilter = (filter: string) => {
    console.log("Demo: Filtering by:", filter);
  };

  return (
    <DashboardLayout>
      <BreadcrumbPage
        title="Chat Interface Test"
        description="Comprehensive testing of all chat interface features and components"
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Test", href: "/chat-test" },
        ]}
      />

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="demo">Live Demo</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="components">Components</TabsTrigger>
        </TabsList>

        <TabsContent value="demo" className="space-y-6">
          <ContentSection
            title="Live Chat Demo"
            description="Interactive chat interface with all features enabled"
          >
            <div className="h-[600px] border rounded-lg overflow-hidden">
              <ChatArea
                initialMessages={sampleMessages}
                onSendMessage={handleSendMessage}
                onLoadHistory={handleLoadHistory}
                onSearch={handleSearch}
                onFilter={handleFilter}
              />
            </div>
          </ContentSection>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <ContentSection
            title="Chat Features"
            description="Overview of all implemented chat features"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Message Types</span>
                  </CardTitle>
                  <CardDescription>
                    Support for different message roles and types
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">User Messages</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Bot className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Assistant Messages</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Settings className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">System Messages</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Send className="h-5 w-5" />
                    <span>Message Status</span>
                  </CardTitle>
                  <CardDescription>
                    Real-time status indicators for messages
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Sending</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Sent</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCheck className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Delivered</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Failed</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Search className="h-5 w-5" />
                    <span>Search & Filter</span>
                  </CardTitle>
                  <CardDescription>
                    Advanced search and filtering capabilities
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Badge variant="outline">Text Search</Badge>
                  <Badge variant="outline">Role Filter</Badge>
                  <Badge variant="outline">Date Filter</Badge>
                  <Badge variant="outline">Status Filter</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Copy className="h-5 w-5" />
                    <span>Message Actions</span>
                  </CardTitle>
                  <CardDescription>
                    Interactive actions for messages
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Copy className="h-4 w-4" />
                    <span className="text-sm">Copy Message</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <ThumbsUp className="h-4 w-4" />
                    <span className="text-sm">Like Message</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <ThumbsDown className="h-4 w-4" />
                    <span className="text-sm">Dislike Message</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="h-5 w-5" />
                    <span>Rich Formatting</span>
                  </CardTitle>
                  <CardDescription>
                    Markdown support with syntax highlighting
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Badge variant="outline">Markdown</Badge>
                  <Badge variant="outline">Code Blocks</Badge>
                  <Badge variant="outline">Tables</Badge>
                  <Badge variant="outline">Lists</Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Real-time Features</span>
                  </CardTitle>
                  <CardDescription>
                    Live updates and interactions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Badge variant="outline">Typing Indicators</Badge>
                  <Badge variant="outline">Auto-scroll</Badge>
                  <Badge variant="outline">Message History</Badge>
                  <Badge variant="outline">Load More</Badge>
                </CardContent>
              </Card>
            </div>
          </ContentSection>
        </TabsContent>

        <TabsContent value="components" className="space-y-6">
          <ContentSection
            title="Chat Components"
            description="Individual components that make up the chat interface"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>ChatArea</CardTitle>
                  <CardDescription>
                    Main container component that orchestrates the entire chat
                    experience
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• Message management and state</li>
                    <li>• Search and filtering controls</li>
                    <li>• Header with chat information</li>
                    <li>• Integration with MessageList and InputArea</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>MessageList</CardTitle>
                  <CardDescription>
                    Scrollable container for displaying messages with advanced
                    features
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• Auto-scroll to latest messages</li>
                    <li>• Load more functionality</li>
                    <li>• Typing indicators</li>
                    <li>• Scroll to bottom button</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>MessageItem</CardTitle>
                  <CardDescription>
                    Individual message component with rich formatting and
                    actions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• Markdown rendering with syntax highlighting</li>
                    <li>• Message status indicators</li>
                    <li>• Copy, like, dislike actions</li>
                    <li>• Metadata display (sources, tokens, model)</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>InputArea</CardTitle>
                  <CardDescription>
                    Message input component with advanced features
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• Auto-resizing textarea</li>
                    <li>• File attachment support</li>
                    <li>• Voice recording (placeholder)</li>
                    <li>• Keyboard shortcuts (Enter to send)</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </ContentSection>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
