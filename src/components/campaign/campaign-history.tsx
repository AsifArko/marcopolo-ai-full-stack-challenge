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
import {
  CampaignHistory as CampaignHistoryType,
  CampaignHistoryEntry,
} from "@/types/campaign";
import {
  Sparkles,
  Edit,
  Rocket,
  Pause,
  CheckCircle,
  XCircle,
  FileText,
} from "lucide-react";

interface CampaignHistoryProps {
  campaignId: string;
}

export function CampaignHistory({ campaignId }: CampaignHistoryProps) {
  const [history, setHistory] = useState<CampaignHistoryType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/campaigns/${campaignId}/history`);
        if (response.ok) {
          const data = await response.json();
          setHistory(data.history);
        }
      } catch (error) {
        console.error("Error fetching campaign history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [campaignId]);

  const getActionIcon = (action: string) => {
    switch (action) {
      case "created":
        return Sparkles;
      case "updated":
        return Edit;
      case "launched":
        return Rocket;
      case "paused":
        return Pause;
      case "completed":
        return CheckCircle;
      case "failed":
        return XCircle;
      default:
        return FileText;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "created":
        return "bg-green-100 text-green-800";
      case "updated":
        return "bg-blue-100 text-blue-800";
      case "launched":
        return "bg-purple-100 text-purple-800";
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

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!history || history.entries.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📋</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No history available
        </h3>
        <p className="text-gray-500 mb-6">
          Campaign history will appear as you make changes
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* History Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Campaign History</CardTitle>
          <CardDescription>
            Complete timeline of campaign changes and events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {history.totalEntries}
              </div>
              <div className="text-sm text-gray-500">Total Events</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {history.entries.filter((e) => e.action === "launched").length}
              </div>
              <div className="text-sm text-gray-500">Launches</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {formatTimestamp(history.lastUpdated)}
              </div>
              <div className="text-sm text-gray-500">Last Updated</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Timeline */}
      <div className="space-y-4">
        {history.entries.map((entry, index) => (
          <Card key={entry.id}>
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    {React.createElement(getActionIcon(entry.action), {
                      className: "w-4 h-4 text-gray-600",
                    })}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium capitalize">{entry.action}</h4>
                      <Badge className={getActionColor(entry.action)}>
                        {entry.action}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatTimestamp(entry.timestamp)}
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mb-3">
                    Campaign {entry.action} by user {entry.userId}
                  </div>

                  {/* Changes Details */}
                  {entry.changes && Object.keys(entry.changes).length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-sm font-medium mb-2">Changes:</div>
                      <div className="space-y-1">
                        {Object.entries(entry.changes).map(([key, value]) => (
                          <div key={key} className="text-xs">
                            <span className="font-medium">{key}:</span>
                            <span className="ml-2 text-gray-600">
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Metadata */}
                  {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="text-sm font-medium mb-2">Details:</div>
                      <div className="space-y-1">
                        {Object.entries(entry.metadata).map(([key, value]) => (
                          <div key={key} className="text-xs">
                            <span className="font-medium">{key}:</span>
                            <span className="ml-2 text-gray-600">
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Timeline Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Timeline Visualization</CardTitle>
          <CardDescription>
            Visual representation of campaign events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

            <div className="space-y-6">
              {history.entries.map((entry, index) => (
                <div
                  key={entry.id}
                  className="relative flex items-start space-x-4"
                >
                  {/* Timeline Dot */}
                  <div className="relative z-10 flex-shrink-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        entry.action === "created"
                          ? "bg-green-500"
                          : entry.action === "launched"
                          ? "bg-purple-500"
                          : entry.action === "completed"
                          ? "bg-green-500"
                          : entry.action === "failed"
                          ? "bg-red-500"
                          : "bg-blue-500"
                      }`}
                    >
                      {React.createElement(getActionIcon(entry.action), {
                        className: "w-4 h-4 text-white",
                      })}
                    </div>
                  </div>

                  {/* Event Content */}
                  <div className="flex-1 min-w-0">
                    <div className="bg-white border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium capitalize">
                          {entry.action}
                        </h4>
                        <div className="text-sm text-gray-500">
                          {formatTimestamp(entry.timestamp)}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        Campaign {entry.action} by user {entry.userId}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
