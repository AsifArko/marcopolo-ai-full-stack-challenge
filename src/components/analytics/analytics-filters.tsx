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
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Filter,
  Calendar,
  Target,
  Bell,
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  AnalyticsAlert,
  MetricType,
  AlertCondition,
  ReportFilters,
} from "@/types/analytics";

interface AnalyticsFiltersProps {
  onFiltersChange: (filters: ReportFilters) => void;
  initialFilters?: ReportFilters;
}

export function AnalyticsFilters({
  onFiltersChange,
  initialFilters,
}: AnalyticsFiltersProps) {
  const [filters, setFilters] = useState<ReportFilters>({
    dateRange: {
      start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      end: new Date(),
    },
    channels: [],
    metrics: [],
    audience: {},
    custom: {},
  });

  const [customDateRange, setCustomDateRange] = useState(false);
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  const availableChannels = [
    "email",
    "sms",
    "push",
    "whatsapp",
    "facebook",
    "instagram",
    "google",
    "shopify",
  ];

  const availableMetrics: MetricType[] = [
    "impression",
    "click",
    "conversion",
    "engagement",
    "cost",
    "revenue",
    "reach",
    "frequency",
    "bounce",
    "unsubscribe",
    "complaint",
  ];

  useEffect(() => {
    if (initialFilters) {
      setFilters(initialFilters);
    }
  }, [initialFilters]);

  useEffect(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const handleDateRangeChange = (range: string) => {
    const endDate = new Date();
    const startDate = new Date();

    switch (range) {
      case "1d":
        startDate.setDate(endDate.getDate() - 1);
        break;
      case "7d":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(endDate.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(endDate.getDate() - 90);
        break;
      case "1y":
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      case "custom":
        setCustomDateRange(true);
        return;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    setCustomDateRange(false);
    setFilters((prev) => ({
      ...prev,
      dateRange: { start: startDate, end: endDate },
    }));
  };

  const handleCustomDateRange = () => {
    if (customStartDate && customEndDate) {
      setFilters((prev) => ({
        ...prev,
        dateRange: {
          start: new Date(customStartDate),
          end: new Date(customEndDate),
        },
      }));
    }
  };

  const handleChannelToggle = (channel: string, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      channels: checked
        ? [...(prev.channels || []), channel]
        : (prev.channels || []).filter((c) => c !== channel),
    }));
  };

  const handleMetricToggle = (metric: MetricType, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      metrics: checked
        ? [...(prev.metrics || []), metric]
        : (prev.metrics || []).filter((m) => m !== metric),
    }));
  };

  const clearFilters = () => {
    setFilters({
      dateRange: {
        start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
      channels: [],
      metrics: [],
      audience: {},
      custom: {},
    });
    setCustomDateRange(false);
    setCustomStartDate("");
    setCustomEndDate("");
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.channels && filters.channels.length > 0) count++;
    if (filters.metrics && filters.metrics.length > 0) count++;
    if (filters.audience && Object.keys(filters.audience).length > 0) count++;
    if (filters.custom && Object.keys(filters.custom).length > 0) count++;
    return count;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Analytics Filters
            </CardTitle>
            <CardDescription>
              Filter and customize your analytics data
            </CardDescription>
          </div>
          {getActiveFiltersCount() > 0 && (
            <Badge variant="secondary">{getActiveFiltersCount()} active</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Date Range */}
        <div>
          <Label className="text-sm font-medium">Date Range</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
            {["1d", "7d", "30d", "90d", "1y", "custom"].map((range) => (
              <Button
                key={range}
                variant={
                  customDateRange
                    ? range === "custom"
                      ? "default"
                      : "outline"
                    : filters.dateRange && range === "7d"
                    ? "default"
                    : "outline"
                }
                size="sm"
                onClick={() => handleDateRangeChange(range)}
                className="text-xs"
              >
                {range === "custom" ? "Custom" : range}
              </Button>
            ))}
          </div>

          {customDateRange && (
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <Label htmlFor="startDate" className="text-xs">
                  Start Date
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="text-xs"
                />
              </div>
              <div>
                <Label htmlFor="endDate" className="text-xs">
                  End Date
                </Label>
                <Input
                  id="endDate"
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="text-xs"
                />
              </div>
              <Button
                size="sm"
                onClick={handleCustomDateRange}
                className="col-span-2"
              >
                Apply Custom Range
              </Button>
            </div>
          )}
        </div>

        {/* Channels */}
        <div>
          <Label className="text-sm font-medium">Channels</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
            {availableChannels.map((channel) => (
              <div key={channel} className="flex items-center space-x-2">
                <Checkbox
                  id={`channel-${channel}`}
                  checked={filters.channels?.includes(channel) || false}
                  onCheckedChange={(checked) =>
                    handleChannelToggle(channel, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`channel-${channel}`}
                  className="text-xs capitalize cursor-pointer"
                >
                  {channel}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Metrics */}
        <div>
          <Label className="text-sm font-medium">Metrics</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
            {availableMetrics.map((metric) => (
              <div key={metric} className="flex items-center space-x-2">
                <Checkbox
                  id={`metric-${metric}`}
                  checked={filters.metrics?.includes(metric) || false}
                  onCheckedChange={(checked) =>
                    handleMetricToggle(metric, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`metric-${metric}`}
                  className="text-xs capitalize cursor-pointer"
                >
                  {metric}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Audience Filters */}
        <div>
          <Label className="text-sm font-medium">Audience Filters</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div>
              <Label htmlFor="ageRange" className="text-xs">
                Age Range
              </Label>
              <Select>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select age range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="18-24">18-24</SelectItem>
                  <SelectItem value="25-34">25-34</SelectItem>
                  <SelectItem value="35-44">35-44</SelectItem>
                  <SelectItem value="45-54">45-54</SelectItem>
                  <SelectItem value="55-64">55-64</SelectItem>
                  <SelectItem value="65+">65+</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="gender" className="text-xs">
                Gender
              </Label>
              <Select>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="all">All</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Clear All
          </Button>
          <div className="text-xs text-gray-500">
            {getActiveFiltersCount()} filter
            {getActiveFiltersCount() !== 1 ? "s" : ""} active
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface AnalyticsAlertsProps {
  campaignId?: string;
  userId?: string;
}

export function AnalyticsAlerts({ campaignId, userId }: AnalyticsAlertsProps) {
  const [alerts, setAlerts] = useState<AnalyticsAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAlert, setEditingAlert] = useState<AnalyticsAlert | null>(null);

  // Form state
  const [alertName, setAlertName] = useState("");
  const [alertDescription, setAlertDescription] = useState("");
  const [alertMetric, setAlertMetric] = useState<MetricType>("impression");
  const [alertCondition, setAlertCondition] =
    useState<AlertCondition>("greater_than");
  const [alertThreshold, setAlertThreshold] = useState(0);
  const [alertActive, setAlertActive] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, [campaignId, userId]);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (campaignId) params.append("campaignId", campaignId);
      if (userId) params.append("userId", userId);

      const response = await fetch(
        `/api/analytics/alerts?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error("Error fetching alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  const createAlert = async () => {
    if (!alertName.trim() || alertThreshold === 0) return;

    setCreating(true);
    try {
      const response = await fetch("/api/analytics/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          campaignId,
          name: alertName,
          description: alertDescription,
          metric: alertMetric,
          condition: alertCondition,
          threshold: alertThreshold,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAlerts((prev) => [data.alert, ...prev]);
        resetForm();
      }
    } catch (error) {
      console.error("Error creating alert:", error);
    } finally {
      setCreating(false);
    }
  };

  const updateAlert = async (alert: AnalyticsAlert) => {
    try {
      const response = await fetch(`/api/analytics/alerts/${alert.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: alertActive,
          threshold: alertThreshold,
          condition: alertCondition,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAlerts((prev) =>
          prev.map((a) => (a.id === alert.id ? data.alert : a))
        );
        setEditingAlert(null);
      }
    } catch (error) {
      console.error("Error updating alert:", error);
    }
  };

  const deleteAlert = async (alertId: string) => {
    try {
      const response = await fetch(`/api/analytics/alerts/${alertId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAlerts((prev) => prev.filter((a) => a.id !== alertId));
      }
    } catch (error) {
      console.error("Error deleting alert:", error);
    }
  };

  const resetForm = () => {
    setAlertName("");
    setAlertDescription("");
    setAlertMetric("impression");
    setAlertCondition("greater_than");
    setAlertThreshold(0);
    setAlertActive(true);
    setShowCreateForm(false);
    setEditingAlert(null);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const getConditionText = (condition: AlertCondition) => {
    switch (condition) {
      case "greater_than":
        return "greater than";
      case "less_than":
        return "less than";
      case "equals":
        return "equals";
      case "changes_by":
        return "changes by";
      case "percentage_change":
        return "percentage change";
      default:
        return condition;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Analytics Alerts</h2>
          <p className="text-gray-600">Set up alerts for important metrics</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchAlerts}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Alert
          </Button>
        </div>
      </div>

      {/* Create Alert Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Alert</CardTitle>
            <CardDescription>
              Set up an alert to monitor specific metrics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="alertName">Alert Name</Label>
                <Input
                  id="alertName"
                  value={alertName}
                  onChange={(e) => setAlertName(e.target.value)}
                  placeholder="Enter alert name..."
                />
              </div>

              <div>
                <Label htmlFor="alertMetric">Metric</Label>
                <Select
                  value={alertMetric}
                  onValueChange={(value) => setAlertMetric(value as MetricType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="impression">Impressions</SelectItem>
                    <SelectItem value="click">Clicks</SelectItem>
                    <SelectItem value="conversion">Conversions</SelectItem>
                    <SelectItem value="cost">Cost</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="engagement">Engagement</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="alertCondition">Condition</Label>
                <Select
                  value={alertCondition}
                  onValueChange={(value) =>
                    setAlertCondition(value as AlertCondition)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="greater_than">Greater than</SelectItem>
                    <SelectItem value="less_than">Less than</SelectItem>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="changes_by">Changes by</SelectItem>
                    <SelectItem value="percentage_change">
                      Percentage change
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="alertThreshold">Threshold</Label>
                <Input
                  id="alertThreshold"
                  type="number"
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(Number(e.target.value))}
                  placeholder="Enter threshold value..."
                />
              </div>
            </div>

            <div>
              <Label htmlFor="alertDescription">Description (Optional)</Label>
              <Input
                id="alertDescription"
                value={alertDescription}
                onChange={(e) => setAlertDescription(e.target.value)}
                placeholder="Enter alert description..."
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="alertActive"
                  checked={alertActive}
                  onCheckedChange={setAlertActive}
                />
                <Label htmlFor="alertActive">Active</Label>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button
                  onClick={createAlert}
                  disabled={
                    creating || !alertName.trim() || alertThreshold === 0
                  }
                >
                  {creating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4 mr-2" />
                      Create Alert
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alerts List */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span className="ml-2">Loading alerts...</span>
        </div>
      ) : alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{alert.name}</h4>
                      <Badge variant={alert.isActive ? "default" : "secondary"}>
                        {alert.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    {alert.description && (
                      <p className="text-sm text-gray-600 mb-2">
                        {alert.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>
                        Alert when <strong>{alert.metric}</strong> is{" "}
                        <strong>{getConditionText(alert.condition)}</strong>{" "}
                        <strong>{alert.threshold}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-400 mt-2">
                      <span>Created: {formatDate(alert.createdAt)}</span>
                      {alert.lastTriggered && (
                        <span>
                          Last triggered: {formatDate(alert.lastTriggered)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingAlert(alert)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteAlert(alert.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-gray-500">
              <Bell className="h-12 w-12 mx-auto mb-4" />
              <p>No alerts configured</p>
              <p className="text-sm">Create your first alert to get started</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
