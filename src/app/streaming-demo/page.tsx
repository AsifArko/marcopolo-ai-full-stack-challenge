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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  StreamingChat,
  StreamingCampaignGenerator,
  StreamingDataSync,
  StreamingAnalytics,
} from "@/components/streaming";

export default function StreamingDemoPage() {
  const [activeTab, setActiveTab] = useState("chat");

  // Mock data for demo
  const mockConnections = [
    {
      id: "conn_1",
      sourceType: "gtm",
      status: "active",
      lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    },
    {
      id: "conn_2",
      sourceType: "facebook",
      status: "active",
      lastSync: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    },
    {
      id: "conn_3",
      sourceType: "shopify",
      status: "inactive",
      lastSync: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Real-time Streaming Demo</h1>
        <p className="text-gray-600">
          Experience live streaming responses across all MarcoPolo features
        </p>
        <div className="mt-4 flex items-center space-x-2">
          <Badge className="bg-green-100 text-green-800">
            <span className="animate-pulse">●</span> Live Streaming
          </Badge>
          <Badge variant="outline">WebSocket Connected</Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="chat">AI Chat</TabsTrigger>
          <TabsTrigger value="campaign">Campaign Generation</TabsTrigger>
          <TabsTrigger value="sync">Data Sync</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Streaming AI Chat</CardTitle>
              <CardDescription>
                Experience real-time AI responses with streaming text generation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StreamingChat
                onMessageComplete={(message) => {
                  console.log("Message completed:", message);
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaign" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Streaming Campaign Generation</CardTitle>
              <CardDescription>
                Watch campaigns being created step-by-step with real-time
                progress updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StreamingCampaignGenerator
                onCampaignGenerated={(campaign) => {
                  console.log("Campaign generated:", campaign);
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Streaming Data Synchronization</CardTitle>
              <CardDescription>
                Monitor data sync progress across all connected sources in
                real-time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StreamingDataSync
                connections={mockConnections}
                onSyncComplete={(connectionId, recordsProcessed) => {
                  console.log(
                    `Sync completed for ${connectionId}: ${recordsProcessed} records`
                  );
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Streaming Analytics</CardTitle>
              <CardDescription>
                Live performance metrics and real-time data updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StreamingAnalytics />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Technical Details */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Technical Implementation</CardTitle>
          <CardDescription>How the streaming system works</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">WebSocket Server</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Socket.io server with TypeScript support</li>
                <li>• Real-time bidirectional communication</li>
                <li>• Automatic reconnection handling</li>
                <li>• Room-based message routing</li>
                <li>• Connection health monitoring</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Client Features</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• React hooks for socket management</li>
                <li>• Type-safe event handling</li>
                <li>• Automatic error recovery</li>
                <li>• Performance optimizations</li>
                <li>• Fallback mechanisms</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
