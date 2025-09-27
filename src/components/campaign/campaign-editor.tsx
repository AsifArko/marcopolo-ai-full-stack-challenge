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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Campaign, CampaignData, ChannelConfig } from "@/types/campaign";

interface CampaignEditorProps {
  campaign: Campaign;
  onUpdate?: (campaign: Campaign) => void;
}

export function CampaignEditor({ campaign, onUpdate }: CampaignEditorProps) {
  const [editedCampaign, setEditedCampaign] = useState<Campaign>(campaign);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    if (onUpdate) {
      onUpdate(editedCampaign);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedCampaign(campaign);
    setIsEditing(false);
  };

  const updateCampaignData = (updates: Partial<CampaignData>) => {
    setEditedCampaign((prev) => ({
      ...prev,
      data: { ...prev.data, ...updates },
    }));
  };

  const toggleChannel = (channelIndex: number) => {
    const channels = [...(editedCampaign.data.channels || [])];
    channels[channelIndex].enabled = !channels[channelIndex].enabled;
    updateCampaignData({ channels });
  };

  const updateChannelContent = (
    channelIndex: number,
    content: Partial<ChannelConfig["content"]>
  ) => {
    const channels = [...(editedCampaign.data.channels || [])];
    channels[channelIndex].content = {
      ...channels[channelIndex].content,
      ...content,
    };
    updateCampaignData({ channels });
  };

  return (
    <div className="space-y-6">
      {/* Campaign Basic Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Campaign Details</CardTitle>
              <CardDescription>
                Basic information about your campaign
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              {isEditing ? (
                <>
                  <Button onClick={handleSave} size="sm">
                    Save
                  </Button>
                  <Button onClick={handleCancel} variant="outline" size="sm">
                    Cancel
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)} size="sm">
                  Edit
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Campaign Name</label>
              <Input
                value={editedCampaign.name}
                onChange={(e) =>
                  setEditedCampaign((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Campaign Type</label>
              <Input
                value={editedCampaign.data.type}
                onChange={(e) =>
                  updateCampaignData({ type: e.target.value as any })
                }
                disabled={!isEditing}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>
            <Input
              value={editedCampaign.data.description}
              onChange={(e) =>
                updateCampaignData({ description: e.target.value })
              }
              disabled={!isEditing}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Objectives</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {(editedCampaign.data.objectives || []).map(
                (objective, index) => (
                  <Badge key={index} variant="outline">
                    {objective}
                  </Badge>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Configuration</CardTitle>
          <CardDescription>
            Set your campaign budget and allocation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Total Budget</label>
              <Input
                type="number"
                value={editedCampaign.data.budget?.total || 0}
                onChange={(e) =>
                  updateCampaignData({
                    budget: {
                      ...editedCampaign.data.budget,
                      total: parseFloat(e.target.value) || 0,
                      currency: editedCampaign.data.budget?.currency || "USD",
                      allocation: editedCampaign.data.budget?.allocation || [],
                      constraints:
                        editedCampaign.data.budget?.constraints || [],
                    },
                  })
                }
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Currency</label>
              <Input
                value={editedCampaign.data.budget?.currency || "USD"}
                onChange={(e) =>
                  updateCampaignData({
                    budget: {
                      ...editedCampaign.data.budget,
                      currency: e.target.value,
                      total: editedCampaign.data.budget?.total || 0,
                      allocation: editedCampaign.data.budget?.allocation || [],
                      constraints:
                        editedCampaign.data.budget?.constraints || [],
                    },
                  })
                }
                disabled={!isEditing}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Channel Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Channel Configuration</CardTitle>
          <CardDescription>Configure your marketing channels</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(editedCampaign.data.channels || []).map((channel, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={channel.enabled}
                    onChange={() => toggleChannel(index)}
                    disabled={!isEditing}
                  />
                  <span className="font-medium capitalize">{channel.type}</span>
                  <Badge variant="outline">Priority {channel.priority}</Badge>
                </div>
              </div>

              {channel.enabled && (
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Headline</label>
                    <Input
                      value={channel.content?.headline || ""}
                      onChange={(e) =>
                        updateChannelContent(index, {
                          headline: e.target.value,
                        })
                      }
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Body Content</label>
                    <textarea
                      className="w-full p-2 border rounded-md"
                      rows={3}
                      value={channel.content?.body || ""}
                      onChange={(e) =>
                        updateChannelContent(index, { body: e.target.value })
                      }
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">
                      Call to Action
                    </label>
                    <Input
                      value={channel.content?.callToAction || ""}
                      onChange={(e) =>
                        updateChannelContent(index, {
                          callToAction: e.target.value,
                        })
                      }
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Target Audience */}
      <Card>
        <CardHeader>
          <CardTitle>Target Audience</CardTitle>
          <CardDescription>
            Define your target audience segments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Demographics</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                <div>
                  <label className="text-xs text-gray-500">Age Range</label>
                  <Input placeholder="25-45" disabled={!isEditing} />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Gender</label>
                  <Input placeholder="All" disabled={!isEditing} />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Location</label>
                  <Input placeholder="United States" disabled={!isEditing} />
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <label className="text-sm font-medium">Interests</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {(
                  editedCampaign.data.targetAudience?.demographics?.interests ||
                  []
                ).map((interest, index) => (
                  <Badge key={index} variant="outline">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Strategy */}
      <Card>
        <CardHeader>
          <CardTitle>Content Strategy</CardTitle>
          <CardDescription>
            Define your content approach and messaging
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Tone</label>
              <Input
                value={editedCampaign.data.content?.tone || ""}
                onChange={(e) =>
                  updateCampaignData({
                    content: {
                      ...editedCampaign.data.content,
                      tone: e.target.value,
                      keyMessages:
                        editedCampaign.data.content?.keyMessages || [],
                      brandVoice: editedCampaign.data.content?.brandVoice || "",
                      creativeDirection:
                        editedCampaign.data.content?.creativeDirection || "",
                      contentPillars:
                        editedCampaign.data.content?.contentPillars || [],
                      assetRequirements:
                        editedCampaign.data.content?.assetRequirements || [],
                    },
                  })
                }
                disabled={!isEditing}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Brand Voice</label>
              <Input
                value={editedCampaign.data.content?.brandVoice || ""}
                onChange={(e) =>
                  updateCampaignData({
                    content: {
                      ...editedCampaign.data.content,
                      brandVoice: e.target.value,
                      keyMessages:
                        editedCampaign.data.content?.keyMessages || [],
                      tone: editedCampaign.data.content?.tone || "",
                      creativeDirection:
                        editedCampaign.data.content?.creativeDirection || "",
                      contentPillars:
                        editedCampaign.data.content?.contentPillars || [],
                      assetRequirements:
                        editedCampaign.data.content?.assetRequirements || [],
                    },
                  })
                }
                disabled={!isEditing}
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Key Messages</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {(editedCampaign.data.content?.keyMessages || []).map(
                (message, index) => (
                  <Badge key={index} variant="outline">
                    {message}
                  </Badge>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
