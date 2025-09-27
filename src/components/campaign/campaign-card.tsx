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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Campaign, CampaignStatus, CampaignType } from "@/types/campaign";
import { CampaignPreview } from "./campaign-preview";
import { CampaignAnalytics } from "./campaign-analytics";
import { CampaignHistory } from "./campaign-history";
import { CampaignEditor } from "./campaign-editor";
import {
  Mail,
  Smartphone,
  DollarSign,
  FileText,
  Target,
  RefreshCw,
  BarChart3,
} from "lucide-react";

interface CampaignCardProps {
  campaign: Campaign;
  onEdit?: (campaign: Campaign) => void;
  onDelete?: (campaignId: string) => void;
  onLaunch?: (campaignId: string) => void;
}

export function CampaignCard({
  campaign,
  onEdit,
  onDelete,
  onLaunch,
}: CampaignCardProps) {
  const getStatusColor = (status: CampaignStatus) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "running":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: CampaignType) => {
    switch (type) {
      case "email":
        return Mail;
      case "social":
        return Smartphone;
      case "paid":
        return DollarSign;
      case "content":
        return FileText;
      case "retargeting":
        return Target;
      case "multi-channel":
        return RefreshCw;
      default:
        return BarChart3;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {React.createElement(getTypeIcon(campaign.data.type), {
              className: "w-6 h-6 text-gray-600",
            })}
            <div>
              <CardTitle className="text-lg">{campaign.name}</CardTitle>
              <CardDescription>{campaign.data.description}</CardDescription>
            </div>
          </div>
          <Badge className={getStatusColor(campaign.status)}>
            {campaign.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Campaign Overview */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Type:</span>
              <span className="ml-2 capitalize">{campaign.data.type}</span>
            </div>
            <div>
              <span className="font-medium">Channels:</span>
              <span className="ml-2">
                {campaign.data.channels?.length || 0}
              </span>
            </div>
            <div>
              <span className="font-medium">Budget:</span>
              <span className="ml-2">
                ${campaign.data.budget?.total?.toLocaleString() || "Not set"}
              </span>
            </div>
            <div>
              <span className="font-medium">Created:</span>
              <span className="ml-2">
                {new Date(campaign.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Objectives */}
          {campaign.data.objectives && campaign.data.objectives.length > 0 && (
            <div>
              <span className="font-medium text-sm">Objectives:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {campaign.data.objectives.map((objective, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {objective}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-2 pt-2">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(campaign)}
              >
                Edit
              </Button>
            )}
            {campaign.status === "draft" && onLaunch && (
              <Button size="sm" onClick={() => onLaunch(campaign.id)}>
                Launch
              </Button>
            )}
            {onDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(campaign.id)}
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface CampaignListProps {
  campaigns: Campaign[];
  onEdit?: (campaign: Campaign) => void;
  onDelete?: (campaignId: string) => void;
  onLaunch?: (campaignId: string) => void;
  loading?: boolean;
}

export function CampaignList({
  campaigns,
  onEdit,
  onDelete,
  onLaunch,
  loading,
}: CampaignListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="w-full">
            <CardHeader>
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="animate-pulse space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                <div className="h-3 bg-gray-200 rounded w-4/6"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (campaigns.length === 0) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No campaigns yet
        </h3>
        <p className="text-gray-500 mb-6">
          Create your first marketing campaign to get started
        </p>
        <Button>Create Campaign</Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {campaigns.map((campaign) => (
        <CampaignCard
          key={campaign.id}
          campaign={campaign}
          onEdit={onEdit}
          onDelete={onDelete}
          onLaunch={onLaunch}
        />
      ))}
    </div>
  );
}

interface CampaignDetailProps {
  campaign: Campaign;
  onUpdate?: (campaign: Campaign) => void;
}

export function CampaignDetail({ campaign, onUpdate }: CampaignDetailProps) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-6">
      {/* Campaign Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{campaign.name}</h1>
          <p className="text-gray-600 mt-1">{campaign.data.description}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className="bg-blue-100 text-blue-800">{campaign.status}</Badge>
          <Badge variant="outline">{campaign.data.type}</Badge>
        </div>
      </div>

      {/* Campaign Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <CampaignEditor campaign={campaign} onUpdate={onUpdate} />
        </TabsContent>

        <TabsContent value="preview">
          <CampaignPreview campaign={campaign} />
        </TabsContent>

        <TabsContent value="analytics">
          <CampaignAnalytics campaignId={campaign.id} />
        </TabsContent>

        <TabsContent value="history">
          <CampaignHistory campaignId={campaign.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
