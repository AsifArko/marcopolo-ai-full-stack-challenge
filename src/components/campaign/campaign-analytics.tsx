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
import { Badge } from "@/components/ui/badge";
import { BarChart3, AlertTriangle } from "lucide-react";
import {
  CampaignAnalytics as CampaignAnalyticsType,
  CampaignMetrics,
  ChannelMetrics,
} from "@/types/campaign";

interface CampaignAnalyticsProps {
  campaignId: string;
}

export function CampaignAnalytics({ campaignId }: CampaignAnalyticsProps) {
  const [analytics, setAnalytics] = useState<CampaignAnalyticsType | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/campaigns/${campaignId}/analytics`);
        if (response.ok) {
          const data = await response.json();
          setAnalytics(data.analytics);
        }
      } catch (error) {
        console.error("Error fetching analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [campaignId]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case "excellent":
        return "bg-green-100 text-green-800";
      case "good":
        return "bg-blue-100 text-blue-800";
      case "average":
        return "bg-yellow-100 text-yellow-800";
      case "poor":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A+":
      case "A":
        return "text-green-600";
      case "B+":
      case "B":
        return "text-blue-600";
      case "C+":
      case "C":
        return "text-yellow-600";
      case "D":
        return "text-orange-600";
      case "F":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No analytics data
        </h3>
        <p className="text-gray-500 mb-6">
          Analytics will appear once your campaign starts running
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Performance</CardTitle>
          <CardDescription>Campaign performance summary</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div
                className={`text-6xl font-bold ${getGradeColor(
                  analytics.overallPerformance.grade
                )}`}
              >
                {analytics.overallPerformance.score}
              </div>
              <div className="text-sm text-gray-500">Performance Score</div>
            </div>
            <div className="text-center">
              <div
                className={`text-4xl font-bold ${getGradeColor(
                  analytics.overallPerformance.grade
                )}`}
              >
                {analytics.overallPerformance.grade}
              </div>
              <div className="text-sm text-gray-500">Grade</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-blue-600">
              {formatNumber(analytics.metrics.impressions)}
            </div>
            <div className="text-sm text-gray-500">Impressions</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-600">
              {formatNumber(analytics.metrics.clicks)}
            </div>
            <div className="text-sm text-gray-500">Clicks</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-purple-600">
              {formatNumber(analytics.metrics.conversions)}
            </div>
            <div className="text-sm text-gray-500">Conversions</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(analytics.metrics.revenue)}
            </div>
            <div className="text-sm text-gray-500">Revenue</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(analytics.metrics.cost)}
            </div>
            <div className="text-sm text-gray-500">Cost</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-indigo-600">
              {formatPercentage(analytics.metrics.ctr)}
            </div>
            <div className="text-sm text-gray-500">CTR</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-pink-600">
              {formatCurrency(analytics.metrics.cpc)}
            </div>
            <div className="text-sm text-gray-500">CPC</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-teal-600">
              {formatPercentage(analytics.metrics.roi)}
            </div>
            <div className="text-sm text-gray-500">ROI</div>
          </CardContent>
        </Card>
      </div>

      {/* Channel Breakdown */}
      {analytics.channelBreakdown && analytics.channelBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Channel Performance</CardTitle>
            <CardDescription>Performance breakdown by channel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.channelBreakdown.map((channel, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium capitalize">
                        {channel.channel}
                      </span>
                      <Badge
                        className={getPerformanceColor(channel.performance)}
                      >
                        {channel.performance}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="font-medium">
                        {formatNumber(channel.metrics.impressions)}
                      </div>
                      <div className="text-gray-500">Impressions</div>
                    </div>
                    <div>
                      <div className="font-medium">
                        {formatNumber(channel.metrics.clicks)}
                      </div>
                      <div className="text-gray-500">Clicks</div>
                    </div>
                    <div>
                      <div className="font-medium">
                        {formatNumber(channel.metrics.conversions)}
                      </div>
                      <div className="text-gray-500">Conversions</div>
                    </div>
                    <div>
                      <div className="font-medium">
                        {formatCurrency(channel.metrics.cost)}
                      </div>
                      <div className="text-gray-500">Cost</div>
                    </div>
                  </div>

                  {channel.recommendations &&
                    channel.recommendations.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="text-sm font-medium mb-2">
                          Recommendations:
                        </div>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {channel.recommendations.map((rec, recIndex) => (
                            <li
                              key={recIndex}
                              className="flex items-start space-x-2"
                            >
                              <span className="text-blue-500">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analytics.overallPerformance.strengths.map((strength, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-green-500">✓</span>
                  <span className="text-sm">{strength}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Opportunities</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analytics.overallPerformance.opportunities.map(
                (opportunity, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-blue-500">→</span>
                    <span className="text-sm">{opportunity}</span>
                  </li>
                )
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weaknesses</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analytics.overallPerformance.weaknesses.map(
                (weakness, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">{weakness}</span>
                  </li>
                )
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Threats</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analytics.overallPerformance.threats.map((threat, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span className="text-sm">{threat}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Cross-Channel Interactions */}
      {analytics.crossChannelInteractions &&
        analytics.crossChannelInteractions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Cross-Channel Interactions</CardTitle>
              <CardDescription>How channels work together</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.crossChannelInteractions.map(
                  (interaction, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">
                          {interaction.channels
                            .map(
                              (ch) => ch.charAt(0).toUpperCase() + ch.slice(1)
                            )
                            .join(" + ")}
                        </div>
                        <Badge variant="outline">
                          {interaction.interactionType}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="font-medium">
                            {formatPercentage(interaction.lift)}
                          </div>
                          <div className="text-gray-500">Lift</div>
                        </div>
                        <div>
                          <div className="font-medium">
                            {formatPercentage(interaction.attribution)}
                          </div>
                          <div className="text-gray-500">Attribution</div>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  );
}
