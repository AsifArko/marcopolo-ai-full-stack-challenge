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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Activity,
  Zap,
  Shield,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

interface AIConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  enableStreaming: boolean;
  enableCaching: boolean;
  rateLimitPerMinute: number;
}

interface AIUsageStats {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  requestsThisMinute: number;
  lastRequestTime: string;
}

interface AIConfigurationProps {
  className?: string;
}

export function AIConfiguration({ className }: AIConfigurationProps) {
  const [config, setConfig] = useState<AIConfig>({
    model: "gpt-4",
    temperature: 0.7,
    maxTokens: 2000,
    enableStreaming: true,
    enableCaching: true,
    rateLimitPerMinute: 30,
  });

  const [usageStats, setUsageStats] = useState<AIUsageStats>({
    totalRequests: 0,
    totalTokens: 0,
    totalCost: 0,
    requestsThisMinute: 0,
    lastRequestTime: new Date().toISOString(),
  });

  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadAIConfiguration();
  }, []);

  const loadAIConfiguration = async () => {
    try {
      const response = await fetch("/api/ai/chat");
      if (response.ok) {
        const data = await response.json();
        setIsAvailable(data.available);
        setConfig(data.config);
        setUsageStats(data.usage);
      }
    } catch (error) {
      console.error("Failed to load AI configuration:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveConfiguration = async () => {
    setIsSaving(true);
    try {
      // In a real implementation, this would save to the database
      // For now, we'll just simulate the save
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Configuration saved:", config);
    } catch (error) {
      console.error("Failed to save configuration:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const resetUsageStats = async () => {
    try {
      // In a real implementation, this would reset the stats
      setUsageStats({
        totalRequests: 0,
        totalTokens: 0,
        totalCost: 0,
        requestsThisMinute: 0,
        lastRequestTime: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Failed to reset usage stats:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 4,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <Tabs defaultValue="settings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="status">Status</TabsTrigger>
        </TabsList>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                AI Configuration
              </CardTitle>
              <CardDescription>
                Configure your AI assistant settings and behavior
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Model Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">AI Model</label>
                <select
                  value={config.model}
                  onChange={(e) =>
                    setConfig({ ...config, model: e.target.value })
                  }
                  className="w-full p-2 border rounded-md"
                >
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                </select>
              </div>

              {/* Temperature */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Temperature: {config.temperature}
                </label>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={config.temperature}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      temperature: parseFloat(e.target.value),
                    })
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>More Focused</span>
                  <span>More Creative</span>
                </div>
              </div>

              {/* Max Tokens */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Max Tokens</label>
                <Input
                  type="number"
                  value={config.maxTokens}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      maxTokens: parseInt(e.target.value),
                    })
                  }
                  min="100"
                  max="4000"
                />
              </div>

              {/* Rate Limiting */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Rate Limit (per minute)
                </label>
                <Input
                  type="number"
                  value={config.rateLimitPerMinute}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      rateLimitPerMinute: parseInt(e.target.value),
                    })
                  }
                  min="1"
                  max="100"
                />
              </div>

              {/* Feature Toggles */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">
                      Enable Streaming
                    </label>
                    <p className="text-xs text-muted-foreground">
                      Stream responses in real-time
                    </p>
                  </div>
                  <Button
                    variant={config.enableStreaming ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setConfig({
                        ...config,
                        enableStreaming: !config.enableStreaming,
                      })
                    }
                  >
                    {config.enableStreaming ? "Enabled" : "Disabled"}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium">
                      Enable Caching
                    </label>
                    <p className="text-xs text-muted-foreground">
                      Cache responses for better performance
                    </p>
                  </div>
                  <Button
                    variant={config.enableCaching ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setConfig({
                        ...config,
                        enableCaching: !config.enableCaching,
                      })
                    }
                  >
                    {config.enableCaching ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button onClick={saveConfiguration} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Configuration"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Tab */}
        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Usage Statistics
              </CardTitle>
              <CardDescription>Monitor your AI usage and costs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {formatNumber(usageStats.totalRequests)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Requests
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {formatNumber(usageStats.totalTokens)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Tokens
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {formatCurrency(usageStats.totalCost)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Cost
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {usageStats.requestsThisMinute}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    This Minute
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Last Request</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(usageStats.lastRequestTime).toLocaleString()}
                    </div>
                  </div>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Average Cost per Request</div>
                    <div className="text-sm text-muted-foreground">
                      {usageStats.totalRequests > 0
                        ? formatCurrency(
                            usageStats.totalCost / usageStats.totalRequests
                          )
                        : "$0.0000"}
                    </div>
                  </div>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button variant="outline" onClick={resetUsageStats}>
                  Reset Statistics
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Status Tab */}
        <TabsContent value="status" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Service Status
              </CardTitle>
              <CardDescription>
                Monitor AI service health and availability
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    <span className="font-medium">AI Service Status</span>
                  </div>
                  <Badge variant={isAvailable ? "default" : "destructive"}>
                    {isAvailable ? (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Available
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3 w-3 mr-1" />
                        Unavailable
                      </>
                    )}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    <span className="font-medium">Configuration</span>
                  </div>
                  <Badge variant="outline">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Valid
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    <span className="font-medium">Rate Limiting</span>
                  </div>
                  <Badge variant="outline">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                </div>
              </div>

              {!isAvailable && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                    <span className="font-medium text-yellow-800 dark:text-yellow-200">
                      Service Unavailable
                    </span>
                  </div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    The AI service is currently unavailable. Please check your
                    OpenAI API key configuration.
                  </p>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <div className="font-medium">Current Configuration</div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Model: {config.model}</div>
                  <div>Temperature: {config.temperature}</div>
                  <div>Max Tokens: {config.maxTokens}</div>
                  <div>Rate Limit: {config.rateLimitPerMinute}/min</div>
                  <div>
                    Streaming: {config.enableStreaming ? "Enabled" : "Disabled"}
                  </div>
                  <div>
                    Caching: {config.enableCaching ? "Enabled" : "Disabled"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
