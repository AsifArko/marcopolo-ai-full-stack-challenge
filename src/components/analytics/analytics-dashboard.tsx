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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Eye,
  MousePointer,
  Target,
  DollarSign,
  Users,
  Calendar,
  Download,
  AlertTriangle,
  RefreshCw,
  Filter,
  Settings,
} from "lucide-react";
import {
  AnalyticsResponse,
  RealtimeAnalytics,
  ReportInsight,
  MetricType,
  ChartData,
  ReportSummary,
} from "@/types/analytics";

interface AnalyticsDashboardProps {
  campaignId?: string;
  userId?: string;
}

export function AnalyticsDashboard({
  campaignId,
  userId,
}: AnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [realtimeAnalytics, setRealtimeAnalytics] =
    useState<RealtimeAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("7d");
  const [selectedMetrics, setSelectedMetrics] = useState<MetricType[]>([
    "impression",
    "click",
    "conversion",
    "cost",
    "revenue",
  ]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [isRealtimeMode, setIsRealtimeMode] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, [campaignId, userId, dateRange, selectedMetrics, selectedChannels]);

  useEffect(() => {
    if (isRealtimeMode && campaignId) {
      const interval = setInterval(() => {
        fetchRealtimeAnalytics();
      }, 5000); // Update every 5 seconds

      return () => clearInterval(interval);
    }
  }, [isRealtimeMode, campaignId]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (campaignId) params.append("campaignId", campaignId);
      if (userId) params.append("userId", userId);
      params.append("metrics", selectedMetrics.join(","));
      params.append("aggregation", "daily");

      if (dateRange !== "all") {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(
          endDate.getDate() - parseInt(dateRange.replace("d", ""))
        );
        params.append("startDate", startDate.toISOString());
        params.append("endDate", endDate.toISOString());
      }

      if (selectedChannels.length > 0) {
        params.append("channels", selectedChannels.join(","));
      }

      const response = await fetch(`/api/analytics?${params.toString()}`);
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

  const fetchRealtimeAnalytics = async () => {
    if (!campaignId) return;

    try {
      const response = await fetch(`/api/analytics/realtime/${campaignId}`);
      if (response.ok) {
        const data = await response.json();
        setRealtimeAnalytics(data.analytics);
      }
    } catch (error) {
      console.error("Error fetching real-time analytics:", error);
    }
  };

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

  const getMetricIcon = (metricType: MetricType) => {
    switch (metricType) {
      case "impression":
        return <Eye className="h-4 w-4" />;
      case "click":
        return <MousePointer className="h-4 w-4" />;
      case "conversion":
        return <Target className="h-4 w-4" />;
      case "cost":
      case "revenue":
        return <DollarSign className="h-4 w-4" />;
      case "engagement":
        return <Users className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <BarChart3 className="h-4 w-4 text-gray-500" />;
    }
  };

  const getInsightColor = (type: ReportInsight["type"]) => {
    switch (type) {
      case "positive":
        return "text-green-600 bg-green-50 border-green-200";
      case "negative":
        return "text-red-600 bg-red-50 border-red-200";
      case "warning":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-gray-600">Monitor your campaign performance</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={isRealtimeMode ? "default" : "outline"}
            size="sm"
            onClick={() => setIsRealtimeMode(!isRealtimeMode)}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Real-time
          </Button>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1d">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={fetchAnalytics}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>

          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Real-time Status */}
      {isRealtimeMode && realtimeAnalytics && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Live Analytics</span>
                <Badge variant="secondary">Real-time</Badge>
              </div>
              <span className="text-xs text-gray-500">
                Last updated:{" "}
                {realtimeAnalytics.lastUpdate.toLocaleTimeString()}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      {analytics?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Impressions
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(analytics.summary.totalImpressions)}
                  </p>
                </div>
                <Eye className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Clicks</p>
                  <p className="text-2xl font-bold">
                    {formatNumber(analytics.summary.totalClicks)}
                  </p>
                </div>
                <MousePointer className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Conversions
                  </p>
                  <p className="text-2xl font-bold">
                    {formatNumber(analytics.summary.totalConversions)}
                  </p>
                </div>
                <Target className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Revenue</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(analytics.summary.totalRevenue)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Performance Metrics */}
      {analytics?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">CTR</p>
                <p className="text-3xl font-bold text-blue-600">
                  {formatPercentage(analytics.summary.overallCTR)}
                </p>
                <p className="text-xs text-gray-500">Click-through rate</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">
                  Conversion Rate
                </p>
                <p className="text-3xl font-bold text-purple-600">
                  {formatPercentage(analytics.summary.overallConversionRate)}
                </p>
                <p className="text-xs text-gray-500">Conversion rate</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-600">ROI</p>
                <p className="text-3xl font-bold text-green-600">
                  {formatPercentage(analytics.summary.overallROI)}
                </p>
                <p className="text-xs text-gray-500">Return on investment</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts and Insights */}
      <Tabs defaultValue="charts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="realtime">Real-time</TabsTrigger>
        </TabsList>

        <TabsContent value="charts" className="space-y-4">
          {analytics?.charts && analytics.charts.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {analytics.charts.map((chart) => (
                <Card key={chart.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {getMetricIcon(chart.id.split("_")[0] as MetricType)}
                      {chart.title}
                    </CardTitle>
                    <CardDescription>
                      {chart.options?.yAxisLabel}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                      <p className="text-gray-500">
                        Chart visualization would go here
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>No chart data available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          {analytics?.insights && analytics.insights.length > 0 ? (
            <div className="space-y-4">
              {analytics.insights.map((insight) => (
                <Card
                  key={insight.id}
                  className={`border ${getInsightColor(insight.type)}`}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        {insight.type === "warning" ? (
                          <AlertTriangle className="h-5 w-5" />
                        ) : (
                          <BarChart3 className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{insight.title}</h4>
                        <p className="text-sm mt-1">{insight.description}</p>
                        {insight.suggestions &&
                          insight.suggestions.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs font-medium mb-1">
                                Suggestions:
                              </p>
                              <ul className="text-xs space-y-1">
                                {insight.suggestions.map(
                                  (suggestion, index) => (
                                    <li key={index}>• {suggestion}</li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {insight.impact} impact
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>No insights available</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="realtime" className="space-y-4">
          {realtimeAnalytics ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Real-time Metrics</h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">Live</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {realtimeAnalytics.metrics.map((metric) => (
                  <Card key={`${metric.type}-${metric.channel || "all"}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600 capitalize">
                            {metric.type}{" "}
                            {metric.channel && `(${metric.channel})`}
                          </p>
                          <p className="text-2xl font-bold">
                            {formatNumber(metric.value)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(metric.trend)}
                          <span
                            className={`text-xs ${
                              metric.changePercent > 0
                                ? "text-green-600"
                                : metric.changePercent < 0
                                ? "text-red-600"
                                : "text-gray-600"
                            }`}
                          >
                            {metric.changePercent > 0 ? "+" : ""}
                            {metric.changePercent.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-gray-500">
                  <RefreshCw className="h-12 w-12 mx-auto mb-4" />
                  <p>Enable real-time mode to see live metrics</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Recommendations */}
      {analytics?.recommendations && analytics.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Recommendations
            </CardTitle>
            <CardDescription>
              AI-powered suggestions to improve your campaign performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analytics.recommendations.map((recommendation, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-sm">{recommendation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
