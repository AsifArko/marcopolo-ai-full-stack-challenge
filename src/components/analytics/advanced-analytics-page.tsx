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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AnalyticsDashboard,
  PerformanceReports,
  AnalyticsFilters,
  AnalyticsAlerts,
} from "@/components/analytics";
import {
  BarChart3,
  FileText,
  Filter,
  Bell,
  TrendingUp,
  Target,
  Users,
  DollarSign,
} from "lucide-react";

interface AdvancedAnalyticsPageProps {
  campaignId?: string;
  userId?: string;
}

export function AdvancedAnalyticsPage({
  campaignId,
  userId,
}: AdvancedAnalyticsPageProps) {
  const [filters, setFilters] = useState({
    dateRange: {
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      end: new Date(),
    },
    channels: [],
    metrics: [],
    audience: {},
    custom: {},
  });

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Advanced Analytics</h1>
          <p className="text-gray-600">
            Comprehensive analytics dashboard with real-time monitoring,
            reporting, and alerts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-sm text-gray-500">Last updated</p>
            <p className="text-sm font-medium">
              {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Campaigns
                </p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Alerts
                </p>
                <p className="text-2xl font-bold">3</p>
              </div>
              <Bell className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Reports Generated
                </p>
                <p className="text-2xl font-bold">8</p>
              </div>
              <FileText className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold">$24,580</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Interface */}
      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Reports
          </TabsTrigger>
          <TabsTrigger value="filters" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </TabsTrigger>
          <TabsTrigger value="alerts" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Alerts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <AnalyticsDashboard campaignId={campaignId} userId={userId} />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <PerformanceReports campaignId={campaignId} userId={userId} />
        </TabsContent>

        <TabsContent value="filters" className="space-y-4">
          <AnalyticsFilters
            onFiltersChange={handleFiltersChange}
            initialFilters={filters}
          />

          {/* Show filtered results */}
          <Card>
            <CardHeader>
              <CardTitle>Filtered Results</CardTitle>
              <CardDescription>
                Analytics data based on your current filters
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">
                <p>
                  Date Range: {filters.dateRange.start.toLocaleDateString()} -{" "}
                  {filters.dateRange.end.toLocaleDateString()}
                </p>
                <p>
                  Channels:{" "}
                  {filters.channels.length > 0
                    ? filters.channels.join(", ")
                    : "All"}
                </p>
                <p>
                  Metrics:{" "}
                  {filters.metrics.length > 0
                    ? filters.metrics.join(", ")
                    : "All"}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <AnalyticsAlerts campaignId={campaignId} userId={userId} />
        </TabsContent>
      </Tabs>

      {/* Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Analytics Features</CardTitle>
          <CardDescription>
            Comprehensive analytics capabilities for your marketing campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-500" />
                Real-time Dashboard
              </h4>
              <p className="text-sm text-gray-600">
                Live analytics with real-time updates, interactive charts, and
                comprehensive metrics tracking.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-green-500" />
                Performance Reports
              </h4>
              <p className="text-sm text-gray-600">
                Generate detailed reports with insights, recommendations, and
                export capabilities.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4 text-purple-500" />
                Advanced Filtering
              </h4>
              <p className="text-sm text-gray-600">
                Filter data by date range, channels, metrics, audience
                demographics, and custom criteria.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4 text-yellow-500" />
                Smart Alerts
              </h4>
              <p className="text-sm text-gray-600">
                Set up automated alerts for performance thresholds and important
                metric changes.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-red-500" />
                Data Visualization
              </h4>
              <p className="text-sm text-gray-600">
                Interactive charts, graphs, and visualizations with multiple
                chart types and formats.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-500" />
                Multi-Channel Analytics
              </h4>
              <p className="text-sm text-gray-600">
                Track performance across all channels with cross-channel
                interaction analysis.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
