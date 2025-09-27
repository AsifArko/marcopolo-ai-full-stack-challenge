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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  ChannelConfig,
  ChannelType,
  ChannelPriority,
} from "@/types/multi-channel";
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

interface ChannelConfigurationProps {
  channel: ChannelConfig;
  onChannelUpdate: (channel: ChannelConfig) => void;
  onRemove: () => void;
}

const channelIcons = {
  email: Mail,
  sms: Smartphone,
  push: Bell,
  whatsapp: MessageSquare,
  facebook: Facebook,
  instagram: Instagram,
  google: Search,
  shopify: ShoppingBag,
};

export function ChannelConfiguration({
  channel,
  onChannelUpdate,
  onRemove,
}: ChannelConfigurationProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localChannel, setLocalChannel] = useState(channel);

  const updateChannel = (updates: Partial<ChannelConfig>) => {
    const updated = { ...localChannel, ...updates };
    setLocalChannel(updated);
    onChannelUpdate(updated);
  };

  const updateSettings = (settings: Partial<ChannelConfig["settings"]>) => {
    updateChannel({
      settings: { ...localChannel.settings, ...settings },
    });
  };

  const updateContent = (content: Partial<ChannelConfig["content"]>) => {
    updateChannel({
      content: { ...localChannel.content, ...content },
    });
  };

  const updateSchedule = (schedule: Partial<ChannelConfig["schedule"]>) => {
    updateChannel({
      schedule: { ...localChannel.schedule, ...schedule },
    });
  };

  const getPriorityColor = (priority: ChannelPriority) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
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

  return (
    <Card className="w-full">
      <CardHeader
        className="cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {React.createElement(channelIcons[channel.type], {
              className: "w-6 h-6 text-gray-600",
            })}
            <div>
              <CardTitle className="text-lg">{localChannel.name}</CardTitle>
              <CardDescription className="capitalize">
                {localChannel.type} Channel
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={getPriorityColor(localChannel.priority)}>
              {localChannel.priority}
            </Badge>
            <Badge className={getStatusColor(localChannel.status)}>
              {localChannel.status}
            </Badge>
            <Switch
              checked={localChannel.enabled}
              onCheckedChange={(checked) => updateChannel({ enabled: checked })}
              onClick={(e) => e.stopPropagation()}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-6">
          {/* Basic Configuration */}
          <div className="space-y-4">
            <h4 className="font-medium">Basic Configuration</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="channel-name">Channel Name</Label>
                <Input
                  id="channel-name"
                  value={localChannel.name}
                  onChange={(e) => updateChannel({ name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={localChannel.priority}
                  onValueChange={(value: ChannelPriority) =>
                    updateChannel({ priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Channel-specific Settings */}
          <div className="space-y-4">
            <h4 className="font-medium">Channel Settings</h4>

            {channel.type === "email" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="from-email">From Email</Label>
                  <Input
                    id="from-email"
                    type="email"
                    value={localChannel.settings.email?.fromEmail || ""}
                    onChange={(e) =>
                      updateSettings({
                        email: {
                          ...localChannel.settings.email,
                          fromEmail: e.target.value,
                          fromName: localChannel.settings.email?.fromName || "",
                          subject: localChannel.settings.email?.subject || "",
                          personalization:
                            localChannel.settings.email?.personalization ||
                            false,
                          tracking: localChannel.settings.email?.tracking || {
                            opens: true,
                            clicks: true,
                            unsubscribes: true,
                          },
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="from-name">From Name</Label>
                  <Input
                    id="from-name"
                    value={localChannel.settings.email?.fromName || ""}
                    onChange={(e) =>
                      updateSettings({
                        email: {
                          ...localChannel.settings.email,
                          fromName: e.target.value,
                          fromEmail:
                            localChannel.settings.email?.fromEmail || "",
                          subject: localChannel.settings.email?.subject || "",
                          personalization:
                            localChannel.settings.email?.personalization ||
                            false,
                          tracking: localChannel.settings.email?.tracking || {
                            opens: true,
                            clicks: true,
                            unsubscribes: true,
                          },
                        },
                      })
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={localChannel.settings.email?.subject || ""}
                    onChange={(e) =>
                      updateSettings({
                        email: {
                          ...localChannel.settings.email,
                          subject: e.target.value,
                          fromEmail:
                            localChannel.settings.email?.fromEmail || "",
                          fromName: localChannel.settings.email?.fromName || "",
                          personalization:
                            localChannel.settings.email?.personalization ||
                            false,
                          tracking: localChannel.settings.email?.tracking || {
                            opens: true,
                            clicks: true,
                            unsubscribes: true,
                          },
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}

            {channel.type === "sms" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="from-number">From Number</Label>
                  <Input
                    id="from-number"
                    value={localChannel.settings.sms?.fromNumber || ""}
                    onChange={(e) =>
                      updateSettings({
                        sms: {
                          ...localChannel.settings.sms,
                          fromNumber: e.target.value,
                          messageType:
                            localChannel.settings.sms?.messageType || "text",
                          deliveryReport:
                            localChannel.settings.sms?.deliveryReport || false,
                          optOutMessage:
                            localChannel.settings.sms?.optOutMessage || "",
                          characterLimit:
                            localChannel.settings.sms?.characterLimit || 160,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="message-type">Message Type</Label>
                  <Select
                    value={localChannel.settings.sms?.messageType || "text"}
                    onValueChange={(value: "text" | "mms") =>
                      updateSettings({
                        sms: {
                          ...localChannel.settings.sms,
                          messageType: value,
                          fromNumber:
                            localChannel.settings.sms?.fromNumber || "",
                          deliveryReport:
                            localChannel.settings.sms?.deliveryReport || false,
                          optOutMessage:
                            localChannel.settings.sms?.optOutMessage || "",
                          characterLimit:
                            localChannel.settings.sms?.characterLimit || 160,
                        },
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="mms">MMS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {channel.type === "push" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="push-title">Title</Label>
                  <Input
                    id="push-title"
                    value={localChannel.settings.push?.title || ""}
                    onChange={(e) =>
                      updateSettings({
                        push: {
                          ...localChannel.settings.push,
                          title: e.target.value,
                          body: localChannel.settings.push?.body || "",
                          priority:
                            localChannel.settings.push?.priority || "normal",
                          ttl: localChannel.settings.push?.ttl || 3600,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="push-priority">Priority</Label>
                  <Select
                    value={localChannel.settings.push?.priority || "normal"}
                    onValueChange={(value: "low" | "normal" | "high") =>
                      updateSettings({
                        push: {
                          ...localChannel.settings.push,
                          priority: value,
                          title: localChannel.settings.push?.title || "",
                          body: localChannel.settings.push?.body || "",
                          ttl: localChannel.settings.push?.ttl || 3600,
                        },
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="push-body">Body</Label>
                  <Textarea
                    id="push-body"
                    value={localChannel.settings.push?.body || ""}
                    onChange={(e) =>
                      updateSettings({
                        push: {
                          ...localChannel.settings.push,
                          body: e.target.value,
                          title: localChannel.settings.push?.title || "",
                          priority:
                            localChannel.settings.push?.priority || "normal",
                          ttl: localChannel.settings.push?.ttl || 3600,
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}

            {channel.type === "whatsapp" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="whatsapp-number">From Number</Label>
                  <Input
                    id="whatsapp-number"
                    value={localChannel.settings.whatsapp?.fromNumber || ""}
                    onChange={(e) =>
                      updateSettings({
                        whatsapp: {
                          ...localChannel.settings.whatsapp,
                          fromNumber: e.target.value,
                          messageType:
                            localChannel.settings.whatsapp?.messageType ||
                            "text",
                          language:
                            localChannel.settings.whatsapp?.language || "en",
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="whatsapp-type">Message Type</Label>
                  <Select
                    value={
                      localChannel.settings.whatsapp?.messageType || "text"
                    }
                    onValueChange={(value: "text" | "template" | "media") =>
                      updateSettings({
                        whatsapp: {
                          ...localChannel.settings.whatsapp,
                          messageType: value,
                          fromNumber:
                            localChannel.settings.whatsapp?.fromNumber || "",
                          language:
                            localChannel.settings.whatsapp?.language || "en",
                        },
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="template">Template</SelectItem>
                      <SelectItem value="media">Media</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Content Configuration */}
          <div className="space-y-4">
            <h4 className="font-medium">Content</h4>
            <div className="space-y-4">
              <div>
                <Label htmlFor="headline">Headline</Label>
                <Input
                  id="headline"
                  value={localChannel.content.text?.headline || ""}
                  onChange={(e) =>
                    updateContent({
                      text: {
                        ...localChannel.content.text,
                        headline: e.target.value,
                        body: localChannel.content.text?.body || "",
                      },
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="body">Body Content</Label>
                <Textarea
                  id="body"
                  rows={4}
                  value={localChannel.content.text?.body || ""}
                  onChange={(e) =>
                    updateContent({
                      text: {
                        ...localChannel.content.text,
                        body: e.target.value,
                        headline: localChannel.content.text?.headline || "",
                      },
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="cta">Call to Action</Label>
                <Input
                  id="cta"
                  value={localChannel.content.text?.callToAction || ""}
                  onChange={(e) =>
                    updateContent({
                      text: {
                        ...localChannel.content.text,
                        callToAction: e.target.value,
                        headline: localChannel.content.text?.headline || "",
                        body: localChannel.content.text?.body || "",
                      },
                    })
                  }
                />
              </div>
            </div>
          </div>

          {/* Scheduling */}
          <div className="space-y-4">
            <h4 className="font-medium">Scheduling</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="schedule-type">Schedule Type</Label>
                <Select
                  value={localChannel.schedule.timing.type}
                  onValueChange={(
                    value: "immediate" | "scheduled" | "recurring"
                  ) =>
                    updateSchedule({
                      timing: { ...localChannel.schedule.timing, type: value },
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="recurring">Recurring</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={localChannel.schedule.timing.timezone}
                  onValueChange={(value) =>
                    updateSchedule({
                      timing: {
                        ...localChannel.schedule.timing,
                        timezone: value,
                      },
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UTC">UTC</SelectItem>
                    <SelectItem value="America/New_York">
                      Eastern Time
                    </SelectItem>
                    <SelectItem value="America/Chicago">
                      Central Time
                    </SelectItem>
                    <SelectItem value="America/Denver">
                      Mountain Time
                    </SelectItem>
                    <SelectItem value="America/Los_Angeles">
                      Pacific Time
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
