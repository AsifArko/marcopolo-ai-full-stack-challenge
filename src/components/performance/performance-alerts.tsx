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


// Performance Alerts Component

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
import {
  Bell,
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
} from "lucide-react";

interface PerformanceAlert {
  id: string;
  userId: string;
  name: string;
  description?: string;
  metric: string;
  condition: string;
  threshold: number;
  isActive: boolean;
  lastTriggered?: string;
  createdAt: string;
  updatedAt: string;
}

const availableMetrics = [
  { value: "lcp", label: "Largest Contentful Paint (LCP)" },
  { value: "fid", label: "First Input Delay (FID)" },
  { value: "cls", label: "Cumulative Layout Shift (CLS)" },
  { value: "fcp", label: "First Contentful Paint (FCP)" },
  { value: "ttfb", label: "Time to First Byte (TTFB)" },
  { value: "pageLoadTime", label: "Page Load Time" },
  { value: "memoryUsage", label: "Memory Usage" },
  { value: "apiResponseTime", label: "API Response Time" },
];

const availableConditions = [
  { value: "greater_than", label: "Greater than" },
  { value: "less_than", label: "Less than" },
  { value: "equals", label: "Equals" },
  { value: "changes_by", label: "Changes by" },
  { value: "percentage_change", label: "Percentage change" },
];

export function PerformanceAlerts() {
  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingAlert, setEditingAlert] = useState<PerformanceAlert | null>(
    null
  );

  // Form state
  const [alertName, setAlertName] = useState("");
  const [alertDescription, setAlertDescription] = useState("");
  const [alertMetric, setAlertMetric] = useState("lcp");
  const [alertCondition, setAlertCondition] = useState("greater_than");
  const [alertThreshold, setAlertThreshold] = useState(0);
  const [alertActive, setAlertActive] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch("/api/performance/alerts");
      if (response.ok) {
        const data = await response.json();
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  const createAlert = async () => {
    if (!alertName.trim() || alertThreshold === 0) return;

    setCreating(true);
    try {
      const response = await fetch("/api/performance/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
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
      console.error("Failed to create alert:", error);
    } finally {
      setCreating(false);
    }
  };

  const updateAlert = async () => {
    if (!editingAlert || !alertName.trim() || alertThreshold === 0) return;

    try {
      const response = await fetch("/api/performance/alerts", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingAlert.id,
          name: alertName,
          description: alertDescription,
          metric: alertMetric,
          condition: alertCondition,
          threshold: alertThreshold,
          isActive: alertActive,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAlerts((prev) =>
          prev.map((alert) =>
            alert.id === editingAlert.id ? data.alert : alert
          )
        );
        setEditingAlert(null);
        resetForm();
      }
    } catch (error) {
      console.error("Failed to update alert:", error);
    }
  };

  const deleteAlert = async (alertId: string) => {
    try {
      const response = await fetch(`/api/performance/alerts?id=${alertId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
      }
    } catch (error) {
      console.error("Failed to delete alert:", error);
    }
  };

  const toggleAlert = async (alert: PerformanceAlert) => {
    try {
      const response = await fetch("/api/performance/alerts", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: alert.id,
          isActive: !alert.isActive,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAlerts((prev) =>
          prev.map((a) => (a.id === alert.id ? data.alert : a))
        );
      }
    } catch (error) {
      console.error("Failed to toggle alert:", error);
    }
  };

  const resetForm = () => {
    setAlertName("");
    setAlertDescription("");
    setAlertMetric("lcp");
    setAlertCondition("greater_than");
    setAlertThreshold(0);
    setAlertActive(true);
  };

  const startEditing = (alert: PerformanceAlert) => {
    setEditingAlert(alert);
    setAlertName(alert.name);
    setAlertDescription(alert.description || "");
    setAlertMetric(alert.metric);
    setAlertCondition(alert.condition);
    setAlertThreshold(alert.threshold);
    setAlertActive(alert.isActive);
  };

  const cancelEditing = () => {
    setEditingAlert(null);
    resetForm();
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  const getMetricLabel = (metric: string) => {
    return availableMetrics.find((m) => m.value === metric)?.label || metric;
  };

  const getConditionLabel = (condition: string) => {
    return (
      availableConditions.find((c) => c.value === condition)?.label || condition
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Alerts</h2>
          <p className="text-gray-600">
            Monitor and alert on performance metrics
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchAlerts}>
            <Settings className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Create/Edit Alert Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {editingAlert ? "Edit Alert" : "Create New Alert"}
          </CardTitle>
          <CardDescription>
            {editingAlert
              ? "Update the performance alert settings"
              : "Set up a new performance alert to monitor metrics"}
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
                placeholder="Enter alert name"
              />
            </div>

            <div>
              <Label htmlFor="alertMetric">Metric</Label>
              <Select value={alertMetric} onValueChange={setAlertMetric}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableMetrics.map((metric) => (
                    <SelectItem key={metric.value} value={metric.value}>
                      {metric.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="alertCondition">Condition</Label>
              <Select value={alertCondition} onValueChange={setAlertCondition}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableConditions.map((condition) => (
                    <SelectItem key={condition.value} value={condition.value}>
                      {condition.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="alertThreshold">Threshold</Label>
              <Input
                id="alertThreshold"
                type="number"
                value={alertThreshold}
                onChange={(e) =>
                  setAlertThreshold(parseFloat(e.target.value) || 0)
                }
                placeholder="Enter threshold value"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="alertDescription">Description (Optional)</Label>
            <Textarea
              id="alertDescription"
              value={alertDescription}
              onChange={(e) => setAlertDescription(e.target.value)}
              placeholder="Enter alert description"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="alertActive"
              checked={alertActive}
              onCheckedChange={setAlertActive}
            />
            <Label htmlFor="alertActive">Active</Label>
          </div>

          <div className="flex items-center gap-2">
            {editingAlert ? (
              <>
                <Button onClick={updateAlert} disabled={creating}>
                  {creating ? "Updating..." : "Update Alert"}
                </Button>
                <Button variant="outline" onClick={cancelEditing}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button onClick={createAlert} disabled={creating}>
                {creating ? "Creating..." : "Create Alert"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <div className="space-y-4">
        {alerts.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Bell className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">
                  No performance alerts configured
                </p>
                <p className="text-sm text-gray-500">
                  Create your first alert to start monitoring performance
                  metrics
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          alerts.map((alert) => (
            <Card key={alert.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{alert.name}</h3>
                      <Badge variant={alert.isActive ? "default" : "secondary"}>
                        {alert.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    {alert.description && (
                      <p className="text-sm text-gray-600 mb-2">
                        {alert.description}
                      </p>
                    )}

                    <div className="text-sm text-gray-500 space-y-1">
                      <p>
                        <span className="font-medium">Metric:</span>{" "}
                        {getMetricLabel(alert.metric)}
                      </p>
                      <p>
                        <span className="font-medium">Condition:</span>{" "}
                        {getConditionLabel(alert.condition)} {alert.threshold}
                      </p>
                      <p>
                        <span className="font-medium">Created:</span>{" "}
                        {formatDate(alert.createdAt)}
                      </p>
                      {alert.lastTriggered && (
                        <p>
                          <span className="font-medium">Last triggered:</span>{" "}
                          {formatDate(alert.lastTriggered)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAlert(alert)}
                    >
                      {alert.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEditing(alert)}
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
          ))
        )}
      </div>
    </div>
  );
}
