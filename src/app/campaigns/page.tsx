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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Campaign, CampaignGenerationResponse } from "@/types/campaign";
import {
  CampaignList,
  CampaignDetail,
} from "@/components/campaign/campaign-card";
import { CampaignGenerator } from "@/components/campaign/campaign-generator";

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(
    null
  );
  const [activeTab, setActiveTab] = useState("list");

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/campaigns");
      if (response.ok) {
        const data = await response.json();
        setCampaigns(data.campaigns);
      }
    } catch (error) {
      console.error("Error loading campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCampaignGenerated = (response: CampaignGenerationResponse) => {
    // Add the new campaign to the list
    setCampaigns((prev) => [response.campaign, ...prev]);
    setSelectedCampaign(response.campaign);
    setActiveTab("detail");

    // Show success message
    console.log("Campaign generated successfully!", response);
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setActiveTab("detail");
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    if (!confirm("Are you sure you want to delete this campaign?")) return;

    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setCampaigns((prev) => prev.filter((c) => c.id !== campaignId));
        if (selectedCampaign?.id === campaignId) {
          setSelectedCampaign(null);
          setActiveTab("list");
        }
      }
    } catch (error) {
      console.error("Error deleting campaign:", error);
    }
  };

  const handleLaunchCampaign = async (campaignId: string) => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "scheduled" }),
      });

      if (response.ok) {
        const updatedCampaign = await response.json();
        setCampaigns((prev) =>
          prev.map((c) => (c.id === campaignId ? updatedCampaign.campaign : c))
        );
        if (selectedCampaign?.id === campaignId) {
          setSelectedCampaign(updatedCampaign.campaign);
        }
      }
    } catch (error) {
      console.error("Error launching campaign:", error);
    }
  };

  const handleUpdateCampaign = (updatedCampaign: Campaign) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === updatedCampaign.id ? updatedCampaign : c))
    );
    setSelectedCampaign(updatedCampaign);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Marketing Campaigns</h1>
        <p className="text-gray-600">
          Create, manage, and optimize your marketing campaigns with AI-powered
          insights
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="list">All Campaigns</TabsTrigger>
          <TabsTrigger value="generate">Generate New</TabsTrigger>
          <TabsTrigger value="detail" disabled={!selectedCampaign}>
            Campaign Details
          </TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Your Campaigns</h2>
              <p className="text-gray-600">
                {campaigns.length} campaign{campaigns.length !== 1 ? "s" : ""}{" "}
                total
              </p>
            </div>
            <Button onClick={() => setActiveTab("generate")}>
              Create New Campaign
            </Button>
          </div>

          <CampaignList
            campaigns={campaigns}
            loading={loading}
            onEdit={handleEditCampaign}
            onDelete={handleDeleteCampaign}
            onLaunch={handleLaunchCampaign}
          />
        </TabsContent>

        <TabsContent value="generate">
          <CampaignGenerator onCampaignGenerated={handleCampaignGenerated} />
        </TabsContent>

        <TabsContent value="detail">
          {selectedCampaign ? (
            <CampaignDetail
              campaign={selectedCampaign}
              onUpdate={handleUpdateCampaign}
            />
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No campaign selected
              </h3>
              <p className="text-gray-500 mb-6">
                Select a campaign from the list to view details
              </p>
              <Button onClick={() => setActiveTab("list")}>
                View All Campaigns
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📈</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Campaign Analytics
            </h3>
            <p className="text-gray-500 mb-6">
              View performance metrics and insights across all campaigns
            </p>
            <Button onClick={() => setActiveTab("list")}>View Campaigns</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
