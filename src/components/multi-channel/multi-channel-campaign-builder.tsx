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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChannelSelector } from "./channel-selector";
import { ChannelConfiguration } from "./channel-configuration";
import {
  MultiChannelCampaign,
  ChannelConfig,
  ChannelType,
} from "@/types/multi-channel";
import { createChannelByType } from "@/lib/multi-channel-service";
import { Smartphone } from "lucide-react";

type MultiChannelStrategy = {
  type: "sequential" | "parallel" | "conditional" | "optimized";
  parameters: Record<string, any>;
};

interface MultiChannelCampaignBuilderProps {
  onCampaignCreate?: (campaign: MultiChannelCampaign) => void;
  onCampaignUpdate?: (campaign: MultiChannelCampaign) => void;
  initialCampaign?: MultiChannelCampaign;
}

export function MultiChannelCampaignBuilder({
  onCampaignCreate,
  onCampaignUpdate,
  initialCampaign,
}: MultiChannelCampaignBuilderProps) {
  const [activeTab, setActiveTab] = useState("setup");
  const [campaign, setCampaign] = useState<Partial<MultiChannelCampaign>>(
    initialCampaign || {
      name: "",
      description: "",
      channels: [],
      strategy: {
        type: "parallel",
        parameters: {},
      },
    }
  );

  const [selectedChannels, setSelectedChannels] = useState<ChannelType[]>([]);

  const handleCampaignUpdate = (updates: Partial<MultiChannelCampaign>) => {
    const updated = { ...campaign, ...updates };
    setCampaign(updated);
    if (onCampaignUpdate) {
      onCampaignUpdate(updated as MultiChannelCampaign);
    }
  };

  const handleChannelsChange = (channelTypes: ChannelType[]) => {
    setSelectedChannels(channelTypes);

    // Create channel configs for new channels
    const existingChannelTypes = campaign.channels?.map((c) => c.type) || [];
    const newChannelTypes = channelTypes.filter(
      (type) => !existingChannelTypes.includes(type)
    );

    const newChannels = newChannelTypes.map((type) =>
      createChannelByType(type, {})
    );
    const updatedChannels = [...(campaign.channels || []), ...newChannels];

    // Remove channels that are no longer selected
    const filteredChannels = updatedChannels.filter((channel) =>
      channelTypes.includes(channel.type)
    );

    handleCampaignUpdate({ channels: filteredChannels });
  };

  const handleChannelUpdate = (updatedChannel: ChannelConfig) => {
    const updatedChannels =
      campaign.channels?.map((channel) =>
        channel.id === updatedChannel.id ? updatedChannel : channel
      ) || [];
    handleCampaignUpdate({ channels: updatedChannels });
  };

  const handleChannelRemove = (channelId: string) => {
    const updatedChannels =
      campaign.channels?.filter((channel) => channel.id !== channelId) || [];
    const updatedChannelTypes = updatedChannels.map((c) => c.type);
    setSelectedChannels(updatedChannelTypes);
    handleCampaignUpdate({ channels: updatedChannels });
  };

  const handleStrategyChange = (strategy: MultiChannelStrategy) => {
    handleCampaignUpdate({ strategy });
  };

  const handleCreateCampaign = () => {
    if (!campaign.name || !campaign.description || !campaign.channels?.length) {
      alert(
        "Please fill in all required fields and select at least one channel"
      );
      return;
    }

    const newCampaign: MultiChannelCampaign = {
      id: `mcc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: campaign.name!,
      description: campaign.description!,
      channels: campaign.channels!,
      strategy: campaign.strategy!,
      performance: {
        totalSent: 0,
        totalDelivered: 0,
        totalOpened: 0,
        totalClicked: 0,
        totalConverted: 0,
        overallROI: 0,
      },
      status: "draft",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (onCampaignCreate) {
      onCampaignCreate(newCampaign);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">
          Multi-Channel Campaign Builder
        </h1>
        <p className="text-gray-600">
          Create and manage campaigns across multiple channels
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="setup">Campaign Setup</TabsTrigger>
          <TabsTrigger value="channels">Channel Selection</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="strategy">Strategy</TabsTrigger>
        </TabsList>

        {/* Campaign Setup */}
        <TabsContent value="setup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Information</CardTitle>
              <CardDescription>
                Basic information about your multi-channel campaign
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="campaign-name">Campaign Name *</Label>
                <Input
                  id="campaign-name"
                  value={campaign.name || ""}
                  onChange={(e) =>
                    handleCampaignUpdate({ name: e.target.value })
                  }
                  placeholder="Enter campaign name"
                />
              </div>
              <div>
                <Label htmlFor="campaign-description">Description *</Label>
                <Textarea
                  id="campaign-description"
                  value={campaign.description || ""}
                  onChange={(e) =>
                    handleCampaignUpdate({ description: e.target.value })
                  }
                  placeholder="Describe your campaign goals and objectives"
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Campaign Summary */}
          {campaign.name && (
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900">
                  Campaign Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <span className="font-medium">Name:</span>
                    <span className="ml-2">{campaign.name}</span>
                  </div>
                  <div>
                    <span className="font-medium">Description:</span>
                    <span className="ml-2">{campaign.description}</span>
                  </div>
                  <div>
                    <span className="font-medium">Channels:</span>
                    <span className="ml-2">
                      {campaign.channels?.length || 0} selected
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Strategy:</span>
                    <span className="ml-2 capitalize">
                      {campaign.strategy?.type || "Not set"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Channel Selection */}
        <TabsContent value="channels" className="space-y-6">
          <ChannelSelector
            selectedChannels={selectedChannels}
            onChannelsChange={handleChannelsChange}
          />
        </TabsContent>

        {/* Channel Configuration */}
        <TabsContent value="configuration" className="space-y-6">
          {campaign.channels && campaign.channels.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Configure Channels</h3>
                <Badge variant="outline">
                  {campaign.channels.length} channel
                  {campaign.channels.length !== 1 ? "s" : ""}
                </Badge>
              </div>
              {campaign.channels.map((channel) => (
                <ChannelConfiguration
                  key={channel.id}
                  channel={channel}
                  onChannelUpdate={handleChannelUpdate}
                  onRemove={() => handleChannelRemove(channel.id)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Smartphone className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No channels selected
                </h3>
                <p className="text-gray-500 mb-6">
                  Go to the Channel Selection tab to choose channels for your
                  campaign
                </p>
                <Button onClick={() => setActiveTab("channels")}>
                  Select Channels
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Strategy Configuration */}
        <TabsContent value="strategy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Strategy</CardTitle>
              <CardDescription>
                Choose how your channels will work together
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="strategy-type">Strategy Type</Label>
                <Select
                  value={campaign.strategy?.type || "parallel"}
                  onValueChange={(
                    value:
                      | "sequential"
                      | "parallel"
                      | "conditional"
                      | "optimized"
                  ) =>
                    handleStrategyChange({
                      type: value,
                      parameters: campaign.strategy?.parameters || {},
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sequential">Sequential</SelectItem>
                    <SelectItem value="parallel">Parallel</SelectItem>
                    <SelectItem value="conditional">Conditional</SelectItem>
                    <SelectItem value="optimized">Optimized</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Strategy-specific parameters */}
              {campaign.strategy?.type === "sequential" && (
                <div>
                  <Label htmlFor="delay">
                    Delay Between Channels (seconds)
                  </Label>
                  <Input
                    id="delay"
                    type="number"
                    value={
                      campaign.strategy.parameters.delayBetweenChannels || 0
                    }
                    onChange={(e) =>
                      handleStrategyChange({
                        ...campaign.strategy!,
                        parameters: {
                          ...campaign.strategy!.parameters,
                          delayBetweenChannels: parseInt(e.target.value) * 1000,
                        },
                      })
                    }
                  />
                </div>
              )}

              {/* Strategy descriptions */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Strategy Descriptions:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>
                    <strong>Sequential:</strong> Channels execute one after
                    another with optional delays
                  </li>
                  <li>
                    <strong>Parallel:</strong> All channels execute
                    simultaneously
                  </li>
                  <li>
                    <strong>Conditional:</strong> Channels execute based on
                    specific conditions
                  </li>
                  <li>
                    <strong>Optimized:</strong> AI-optimized execution based on
                    performance data
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <Button variant="outline">Save Draft</Button>
        <Button onClick={handleCreateCampaign}>Create Campaign</Button>
      </div>
    </div>
  );
}
