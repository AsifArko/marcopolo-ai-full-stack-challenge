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
import { useSocket } from "@/hooks/use-socket";
import { TrendingUp, ArrowRight, BarChart3, TrendingDown } from "lucide-react";

interface StreamingAnalyticsProps {
  campaignId?: string;
  connectionId?: string;
}

interface AnalyticsMetric {
  name: string;
  value: number;
  change: number;
  trend: "up" | "down" | "stable";
  timestamp: Date;
}

export function StreamingAnalytics({
  campaignId,
  connectionId,
}: StreamingAnalyticsProps) {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const { socket, isConnected, emit, on, off } = useSocket();

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    const handleMetricUpdate = (data: {
      campaignId?: string;
      connectionId?: string;
      metric: AnalyticsMetric;
    }) => {
      // Check if this update is relevant to our component
      if (
        (campaignId && data.campaignId === campaignId) ||
        (connectionId && data.connectionId === connectionId) ||
        (!campaignId && !connectionId) // Global updates
      ) {
        setMetrics((prev) => {
          const existing = prev.find((m) => m.name === data.metric.name);
          if (existing) {
            return prev.map((m) =>
              m.name === data.metric.name ? data.metric : m
            );
          } else {
            return [...prev, data.metric];
          }
        });
        setLastUpdate(new Date());
      }
    };

    const handleStreamingStart = (data: {
      campaignId?: string;
      connectionId?: string;
    }) => {
      if (
        (campaignId && data.campaignId === campaignId) ||
        (connectionId && data.connectionId === connectionId)
      ) {
        setIsStreaming(true);
      }
    };

    const handleStreamingEnd = (data: {
      campaignId?: string;
      connectionId?: string;
    }) => {
      if (
        (campaignId && data.campaignId === campaignId) ||
        (connectionId && data.connectionId === connectionId)
      ) {
        setIsStreaming(false);
      }
    };

    on("analytics-metric-update", handleMetricUpdate);
    on("analytics-streaming-start", handleStreamingStart);
    on("analytics-streaming-end", handleStreamingEnd);

    return () => {
      off("analytics-metric-update", handleMetricUpdate);
      off("analytics-streaming-start", handleStreamingStart);
      off("analytics-streaming-end", handleStreamingEnd);
    };
  }, [socket, campaignId, connectionId, on, off]);

  const formatValue = (value: number, name: string) => {
    if (
      name.toLowerCase().includes("rate") ||
      name.toLowerCase().includes("percentage")
    ) {
      return `${value.toFixed(1)}%`;
    }
    if (
      name.toLowerCase().includes("cost") ||
      name.toLowerCase().includes("revenue")
    ) {
      return `$${value.toLocaleString()}`;
    }
    return value.toLocaleString();
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return TrendingUp;
      case "down":
        return TrendingDown;
      case "stable":
        return ArrowRight;
    }
  };

  const getTrendColor = (trend: "up" | "down" | "stable") => {
    switch (trend) {
      case "up":
        return "text-green-600";
      case "down":
        return "text-red-600";
      case "stable":
        return "text-gray-600";
    }
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return "text-green-600";
    if (change < 0) return "text-red-600";
    return "text-gray-600";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-gray-600" />
            <span>Real-time Analytics</span>
            {isStreaming && (
              <Badge className="bg-blue-100 text-blue-800">
                <span className="animate-pulse">●</span> Live
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Live metrics and performance data
            {lastUpdate && (
              <span className="ml-2 text-gray-500">
                • Last updated: {lastUpdate.toLocaleTimeString()}
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span className="text-sm text-gray-600">
              {isConnected ? "Connected to analytics stream" : "Disconnected"}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      {metrics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((metric, index) => (
            <Card key={index} className="relative">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{metric.name}</h3>
                  {React.createElement(getTrendIcon(metric.trend), {
                    className: "w-5 h-5 text-gray-600",
                  })}
                </div>

                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {formatValue(metric.value, metric.name)}
                  </div>

                  <div className="flex items-center space-x-2 text-sm">
                    <span className={getChangeColor(metric.change)}>
                      {metric.change > 0 ? "+" : ""}
                      {formatValue(metric.change, metric.name)}
                    </span>
                    <span className={getTrendColor(metric.trend)}>
                      {metric.trend}
                    </span>
                  </div>

                  <div className="text-xs text-gray-500">
                    Updated: {metric.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No metrics available
            </h3>
            <p className="text-gray-500">
              {isStreaming
                ? "Metrics will appear as data is processed..."
                : "Start a campaign or sync data to see live metrics"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Performance Indicators */}
      {isStreaming && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Live Performance</CardTitle>
            <CardDescription className="text-blue-700">
              Real-time performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {metrics.length}
                </div>
                <div className="text-sm text-blue-700">Active Metrics</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {metrics.filter((m) => m.trend === "up").length}
                </div>
                <div className="text-sm text-blue-700">Improving</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {lastUpdate
                    ? Math.floor((Date.now() - lastUpdate.getTime()) / 1000)
                    : 0}
                  s
                </div>
                <div className="text-sm text-blue-700">Last Update</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
