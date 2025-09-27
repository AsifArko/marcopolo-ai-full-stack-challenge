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
import { Checkbox } from "@/components/ui/checkbox";
import { ChannelType, ChannelConfig } from "@/types/multi-channel";
import {
  Mail,
  Smartphone,
  Bell,
  MessageSquare,
  Facebook,
  Instagram,
  Search,
  ShoppingBag,
} from "lucide-react";

interface ChannelSelectorProps {
  selectedChannels: ChannelType[];
  onChannelsChange: (channels: ChannelType[]) => void;
  availableChannels?: ChannelType[];
}

const channelInfo = {
  email: {
    name: "Email",
    description: "Send personalized emails to your subscribers",
    icon: Mail,
    color: "bg-gray-100 text-gray-800",
    features: ["Personalization", "Rich Content", "Analytics", "A/B Testing"],
  },
  sms: {
    name: "SMS",
    description: "Reach customers instantly with text messages",
    icon: Smartphone,
    color: "bg-gray-100 text-gray-800",
    features: ["Instant Delivery", "High Open Rate", "Direct Communication"],
  },
  push: {
    name: "Push Notifications",
    description: "Engage users with mobile and web notifications",
    icon: Bell,
    color: "bg-gray-100 text-gray-800",
    features: ["Real-time", "Rich Media", "Deep Linking"],
  },
  whatsapp: {
    name: "WhatsApp",
    description: "Connect with customers through WhatsApp Business",
    icon: MessageSquare,
    color: "bg-gray-100 text-gray-800",
    features: ["Global Reach", "Rich Media", "Two-way Communication"],
  },
  facebook: {
    name: "Facebook",
    description: "Run targeted ads on Facebook platform",
    icon: Facebook,
    color: "bg-gray-100 text-gray-800",
    features: ["Advanced Targeting", "Visual Content", "Social Proof"],
  },
  instagram: {
    name: "Instagram",
    description: "Engage audiences with visual content on Instagram",
    icon: Instagram,
    color: "bg-gray-100 text-gray-800",
    features: ["Visual Content", "Stories", "Influencer Marketing"],
  },
  google: {
    name: "Google Ads",
    description: "Reach customers through Google's advertising network",
    icon: Search,
    color: "bg-gray-100 text-gray-800",
    features: ["Search Intent", "Display Network", "YouTube"],
  },
  shopify: {
    name: "Shopify",
    description: "Integrate with Shopify store for e-commerce campaigns",
    icon: ShoppingBag,
    color: "bg-gray-100 text-gray-800",
    features: ["Product Sync", "Order Tracking", "Customer Data"],
  },
};

export function ChannelSelector({
  selectedChannels,
  onChannelsChange,
  availableChannels = Object.keys(channelInfo) as ChannelType[],
}: ChannelSelectorProps) {
  const [expandedChannel, setExpandedChannel] = useState<ChannelType | null>(
    null
  );

  const handleChannelToggle = (channelType: ChannelType) => {
    if (selectedChannels.includes(channelType)) {
      onChannelsChange(selectedChannels.filter((c) => c !== channelType));
    } else {
      onChannelsChange([...selectedChannels, channelType]);
    }
  };

  const handleSelectAll = () => {
    onChannelsChange(availableChannels);
  };

  const handleDeselectAll = () => {
    onChannelsChange([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Select Channels</h3>
          <p className="text-sm text-gray-600">
            Choose which channels to include in your multi-channel campaign
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleSelectAll}>
            Select All
          </Button>
          <Button variant="outline" size="sm" onClick={handleDeselectAll}>
            Deselect All
          </Button>
        </div>
      </div>

      {/* Channel Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {availableChannels.map((channelType) => {
          const info = channelInfo[channelType];
          const isSelected = selectedChannels.includes(channelType);
          const isExpanded = expandedChannel === channelType;

          return (
            <Card
              key={channelType}
              className={`cursor-pointer transition-all duration-200 ${
                isSelected
                  ? "ring-2 ring-blue-500 bg-blue-50"
                  : "hover:shadow-md"
              }`}
              onClick={() =>
                setExpandedChannel(isExpanded ? null : channelType)
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <info.icon className="w-6 h-6 text-gray-600" />
                    <div>
                      <CardTitle className="text-base">{info.name}</CardTitle>
                      <CardDescription className="text-xs">
                        {info.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Checkbox
                    checked={isSelected}
                    onChange={() => handleChannelToggle(channelType)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Features</h4>
                      <div className="flex flex-wrap gap-1">
                        {info.features.map((feature, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="text-xs"
                          >
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <Badge className={info.color}>
                        {isSelected ? "Selected" : "Available"}
                      </Badge>
                      <Button
                        size="sm"
                        variant={isSelected ? "destructive" : "default"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChannelToggle(channelType);
                        }}
                      >
                        {isSelected ? "Remove" : "Add"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Selection Summary */}
      {selectedChannels.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-blue-900">
                  {selectedChannels.length} channel
                  {selectedChannels.length !== 1 ? "s" : ""} selected
                </h4>
                <p className="text-sm text-blue-700">
                  {selectedChannels
                    .map((type) => channelInfo[type].name)
                    .join(", ")}
                </p>
              </div>
              <Badge className="bg-blue-100 text-blue-800">
                {selectedChannels.length} Selected
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
