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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Campaign,
  CampaignPreview as CampaignPreviewType,
} from "@/types/campaign";

interface CampaignPreviewProps {
  campaign: Campaign;
}

export function CampaignPreview({ campaign }: CampaignPreviewProps) {
  const [previews, setPreviews] = useState<CampaignPreviewType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<string>("");

  useEffect(() => {
    // Mock preview generation - in real app, this would call the API
    const generatePreviews = async () => {
      setLoading(true);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const mockPreviews: CampaignPreviewType[] = (campaign.data.channels || [])
        .filter((channel) => channel.enabled)
        .map((channel, index) => ({
          id: `preview_${campaign.id}_${channel.type}`,
          campaignId: campaign.id,
          channel: channel.type,
          content: channel.content,
          metadata: {
            device: "desktop",
            platform: channel.type,
            audience: "targeted",
            estimatedReach: Math.floor(Math.random() * 10000) + 1000,
            estimatedCost: Math.floor(Math.random() * 1000) + 100,
            estimatedEngagement: Math.floor(Math.random() * 20) + 5,
          },
          generatedAt: new Date(),
        }));

      setPreviews(mockPreviews);
      if (mockPreviews.length > 0) {
        setSelectedChannel(mockPreviews[0].channel);
      }
      setLoading(false);
    };

    generatePreviews();
  }, [campaign]);

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email":
        return "📧";
      case "facebook":
        return "📘";
      case "instagram":
        return "📷";
      case "google":
        return "🔍";
      case "shopify":
        return "🛍️";
      case "sms":
        return "📱";
      case "push":
        return "🔔";
      case "whatsapp":
        return "💬";
      default:
        return "📊";
    }
  };

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case "email":
        return "bg-blue-100 text-blue-800";
      case "facebook":
        return "bg-blue-100 text-blue-800";
      case "instagram":
        return "bg-pink-100 text-pink-800";
      case "google":
        return "bg-red-100 text-red-800";
      case "shopify":
        return "bg-green-100 text-green-800";
      case "sms":
        return "bg-gray-100 text-gray-800";
      case "push":
        return "bg-purple-100 text-purple-800";
      case "whatsapp":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (previews.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">👀</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No previews available
        </h3>
        <p className="text-gray-500 mb-6">
          Enable channels in your campaign to generate previews
        </p>
        <Button>Configure Channels</Button>
      </div>
    );
  }

  const selectedPreview = previews.find((p) => p.channel === selectedChannel);

  return (
    <div className="space-y-6">
      {/* Channel Selector */}
      <div className="flex flex-wrap gap-2">
        {previews.map((preview) => (
          <Button
            key={preview.channel}
            variant={
              selectedChannel === preview.channel ? "default" : "outline"
            }
            onClick={() => setSelectedChannel(preview.channel)}
            className="flex items-center space-x-2"
          >
            <span>{getChannelIcon(preview.channel)}</span>
            <span className="capitalize">{preview.channel}</span>
          </Button>
        ))}
      </div>

      {/* Preview Content */}
      {selectedPreview && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Preview Display */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>{getChannelIcon(selectedPreview.channel)}</span>
                <span className="capitalize">
                  {selectedPreview.channel} Preview
                </span>
              </CardTitle>
              <CardDescription>
                How your campaign will appear to your audience
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-6 bg-gray-50">
                {/* Email Preview */}
                {selectedPreview.channel === "email" && (
                  <div className="bg-white border rounded-lg p-4">
                    <div className="border-b pb-2 mb-4">
                      <div className="text-sm text-gray-600">
                        From: Your Business
                      </div>
                      <div className="text-sm text-gray-600">
                        To: customer@example.com
                      </div>
                      <div className="font-medium">
                        {selectedPreview.content.headline}
                      </div>
                    </div>
                    <div className="text-sm leading-relaxed">
                      {selectedPreview.content.body}
                    </div>
                    <div className="mt-4">
                      <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {selectedPreview.content.callToAction}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Social Media Preview */}
                {(selectedPreview.channel === "facebook" ||
                  selectedPreview.channel === "instagram") && (
                  <div className="bg-white border rounded-lg p-4 max-w-sm">
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                      <div>
                        <div className="text-sm font-medium">Your Business</div>
                        <div className="text-xs text-gray-500">Sponsored</div>
                      </div>
                    </div>
                    <div className="text-sm mb-3">
                      {selectedPreview.content.body}
                    </div>
                    <div className="bg-gray-200 h-32 rounded mb-3"></div>
                    <div className="text-xs text-gray-500 mb-2">
                      {selectedPreview.content.headline}
                    </div>
                    <Button size="sm" className="w-full">
                      {selectedPreview.content.callToAction}
                    </Button>
                  </div>
                )}

                {/* SMS Preview */}
                {selectedPreview.channel === "sms" && (
                  <div className="bg-white border rounded-lg p-4 max-w-sm">
                    <div className="text-xs text-gray-500 mb-2">
                      SMS Message
                    </div>
                    <div className="bg-blue-50 border rounded-lg p-3">
                      <div className="text-sm">
                        {selectedPreview.content.body}
                      </div>
                      <div className="text-xs text-blue-600 mt-2">
                        {selectedPreview.content.callToAction}
                      </div>
                    </div>
                  </div>
                )}

                {/* Push Notification Preview */}
                {selectedPreview.channel === "push" && (
                  <div className="bg-white border rounded-lg p-4 max-w-sm">
                    <div className="text-xs text-gray-500 mb-2">
                      Push Notification
                    </div>
                    <div className="bg-gray-100 border rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-4 h-4 bg-gray-400 rounded"></div>
                        <div className="text-xs font-medium">Your App</div>
                      </div>
                      <div className="text-sm font-medium mb-1">
                        {selectedPreview.content.headline}
                      </div>
                      <div className="text-xs text-gray-600">
                        {selectedPreview.content.body}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Preview Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Preview Metrics</CardTitle>
              <CardDescription>
                Estimated performance for this channel
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {selectedPreview.metadata.estimatedReach.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Estimated Reach</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    ${selectedPreview.metadata.estimatedCost.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Estimated Cost</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {selectedPreview.metadata.estimatedEngagement}%
                  </div>
                  <div className="text-sm text-gray-500">Engagement Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {selectedPreview.channel}
                  </div>
                  <div className="text-sm text-gray-500">Channel</div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Content Details</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Headline:</span>
                    <span className="ml-2">
                      {selectedPreview.content.headline || "Not set"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Body:</span>
                    <span className="ml-2">
                      {selectedPreview.content.body || "Not set"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">CTA:</span>
                    <span className="ml-2">
                      {selectedPreview.content.callToAction || "Not set"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Preview Info</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Generated:</span>
                    <span className="ml-2">
                      {new Date(selectedPreview.generatedAt).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Device:</span>
                    <span className="ml-2 capitalize">
                      {selectedPreview.metadata.device}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Platform:</span>
                    <span className="ml-2 capitalize">
                      {selectedPreview.metadata.platform}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* All Previews Summary */}
      <Card>
        <CardHeader>
          <CardTitle>All Channel Previews</CardTitle>
          <CardDescription>Overview of all enabled channels</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {previews.map((preview) => (
              <div
                key={preview.channel}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedChannel === preview.channel
                    ? "border-blue-500 bg-blue-50"
                    : "hover:bg-gray-50"
                }`}
                onClick={() => setSelectedChannel(preview.channel)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span>{getChannelIcon(preview.channel)}</span>
                    <span className="font-medium capitalize">
                      {preview.channel}
                    </span>
                  </div>
                  <Badge className={getChannelColor(preview.channel)}>
                    Active
                  </Badge>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>
                    Reach: {preview.metadata.estimatedReach.toLocaleString()}
                  </div>
                  <div>
                    Cost: ${preview.metadata.estimatedCost.toLocaleString()}
                  </div>
                  <div>Engagement: {preview.metadata.estimatedEngagement}%</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
