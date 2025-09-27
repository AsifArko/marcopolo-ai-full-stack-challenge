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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MultiChannelCampaignBuilder } from "@/components/multi-channel";
import { MultiChannelCampaign, ChannelConfig } from "@/types/multi-channel";

export default function MultiChannelCampaignsPage() {
  const [activeTab, setActiveTab] = useState("builder");
  const [campaigns, setCampaigns] = useState<MultiChannelCampaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] =
    useState<MultiChannelCampaign | null>(null);

  const handleCampaignCreate = (campaign: MultiChannelCampaign) => {
    setCampaigns((prev) => [campaign, ...prev]);
    setSelectedCampaign(campaign);
    setActiveTab("campaigns");
  };

  const handleCampaignUpdate = (updatedCampaign: MultiChannelCampaign) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === updatedCampaign.id ? updatedCampaign : c))
    );
    if (selectedCampaign?.id === updatedCampaign.id) {
      setSelectedCampaign(updatedCampaign);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "running":
        return "bg-green-100 text-green-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getChannelIcon = (type: string) => {
    const icons = {
      email: "📧",
      sms: "📱",
      push: "🔔",
      whatsapp: "💬",
      facebook: "📘",
      instagram: "📷",
      google: "🔍",
      shopify: "🛍️",
    };
    return icons[type as keyof typeof icons] || "📱";
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Multi-Channel Campaigns</h1>
        <p className="text-gray-600">
          Create and manage campaigns across multiple channels for maximum reach
          and engagement
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="builder">Campaign Builder</TabsTrigger>
          <TabsTrigger value="campaigns">My Campaigns</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        {/* Campaign Builder */}
        <TabsContent value="builder">
          <MultiChannelCampaignBuilder
            onCampaignCreate={handleCampaignCreate}
            onCampaignUpdate={handleCampaignUpdate}
            initialCampaign={selectedCampaign || undefined}
          />
        </TabsContent>

        {/* Campaigns List */}
        <TabsContent value="campaigns" className="space-y-6">
          {campaigns.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Your Campaigns</h2>
                <Button onClick={() => setActiveTab("builder")}>
                  Create New Campaign
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {campaigns.map((campaign) => (
                  <Card
                    key={campaign.id}
                    className={`cursor-pointer transition-all ${
                      selectedCampaign?.id === campaign.id
                        ? "ring-2 ring-blue-500"
                        : "hover:shadow-md"
                    }`}
                    onClick={() => setSelectedCampaign(campaign)}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          {campaign.name}
                        </CardTitle>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </div>
                      <CardDescription>{campaign.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* Channels */}
                        <div>
                          <h4 className="text-sm font-medium mb-2">Channels</h4>
                          <div className="flex flex-wrap gap-1">
                            {campaign.channels.map((channel) => (
                              <Badge
                                key={channel.id}
                                variant="outline"
                                className="text-xs"
                              >
                                {getChannelIcon(channel.type)} {channel.type}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {/* Strategy */}
                        <div>
                          <h4 className="text-sm font-medium mb-1">Strategy</h4>
                          <Badge variant="secondary" className="text-xs">
                            {campaign.strategy.type}
                          </Badge>
                        </div>

                        {/* Performance */}
                        <div>
                          <h4 className="text-sm font-medium mb-2">
                            Performance
                          </h4>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-gray-500">Sent:</span>
                              <span className="ml-1 font-medium">
                                {campaign.performance.totalSent}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Delivered:</span>
                              <span className="ml-1 font-medium">
                                {campaign.performance.totalDelivered}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Opened:</span>
                              <span className="ml-1 font-medium">
                                {campaign.performance.totalOpened}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Clicked:</span>
                              <span className="ml-1 font-medium">
                                {campaign.performance.totalClicked}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Timestamps */}
                        <div className="text-xs text-gray-500">
                          Created: {campaign.createdAt.toLocaleDateString()}
                          {campaign.startedAt && (
                            <div>
                              Started: {campaign.startedAt.toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-6xl mb-4">🚀</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No campaigns yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Create your first multi-channel campaign to get started
                </p>
                <Button onClick={() => setActiveTab("builder")}>
                  Create Campaign
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Templates */}
        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Templates</CardTitle>
              <CardDescription>
                Pre-built templates for common multi-channel campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    name: "Welcome Series",
                    description:
                      "Onboard new users across email, SMS, and push notifications",
                    channels: ["email", "sms", "push"],
                    category: "Onboarding",
                  },
                  {
                    name: "Product Launch",
                    description: "Announce new products through all channels",
                    channels: ["email", "facebook", "instagram", "push"],
                    category: "Product",
                  },
                  {
                    name: "Holiday Sale",
                    description:
                      "Promote seasonal sales across multiple channels",
                    channels: ["email", "sms", "facebook", "google"],
                    category: "Promotion",
                  },
                  {
                    name: "Cart Abandonment",
                    description:
                      "Recover abandoned carts with targeted messaging",
                    channels: ["email", "sms", "push"],
                    category: "E-commerce",
                  },
                  {
                    name: "Event Promotion",
                    description: "Promote events and webinars",
                    channels: ["email", "facebook", "whatsapp"],
                    category: "Events",
                  },
                  {
                    name: "Customer Retention",
                    description: "Re-engage inactive customers",
                    channels: ["email", "sms", "push", "facebook"],
                    category: "Retention",
                  },
                ].map((template, index) => (
                  <Card key={index} className="cursor-pointer hover:shadow-md">
                    <CardHeader>
                      <CardTitle className="text-base">
                        {template.name}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {template.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-sm font-medium mb-2">Channels</h4>
                          <div className="flex flex-wrap gap-1">
                            {template.channels.map((channel) => (
                              <Badge
                                key={channel}
                                variant="outline"
                                className="text-xs"
                              >
                                {getChannelIcon(channel)} {channel}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            {template.category}
                          </Badge>
                          <Button size="sm" variant="outline">
                            Use Template
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
