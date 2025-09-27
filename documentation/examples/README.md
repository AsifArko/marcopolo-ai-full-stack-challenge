# PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
# 
# Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
# 
# This software is proprietary and confidential. It is provided solely for 
# evaluation purposes in connection with a coding challenge/technical assessment.
# 
# RESTRICTIONS:
# - NO COMMERCIAL USE
# - NO COPYING, MODIFICATION, OR DISTRIBUTION
# - NO DERIVATIVE WORKS
# - NO REVERSE ENGINEERING
# 
# By accessing this file, you agree to be bound by the terms of the LICENSE file.
# Any unauthorized use is strictly prohibited and may result in legal action.
#


# MarcoPolo Challenge - Code Examples

## Overview

This document provides comprehensive code examples for integrating with and extending the MarcoPolo Challenge platform. Examples cover API usage, custom integrations, and advanced features.

## Table of Contents

1. [API Integration Examples](#api-integration-examples)
2. [Authentication Examples](#authentication-examples)
3. [Campaign Management Examples](#campaign-management-examples)
4. [Analytics Examples](#analytics-examples)
5. [Webhook Examples](#webhook-examples)
6. [Custom Integration Examples](#custom-integration-examples)
7. [Error Handling Examples](#error-handling-examples)

## API Integration Examples

### Basic API Client Setup

```typescript
// lib/api-client.ts
import axios, { AxiosInstance, AxiosResponse } from "axios";

export class MarcoPoloAPIClient {
  private client: AxiosInstance;
  private baseURL: string;
  private apiKey: string;

  constructor(baseURL: string, apiKey: string) {
    this.baseURL = baseURL;
    this.apiKey = apiKey;

    this.client = axios.create({
      baseURL: `${baseURL}/api`,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(
          `Making ${config.method?.toUpperCase()} request to ${config.url}`
        );
        return config;
      },
      (error) => {
        console.error("Request error:", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Handle authentication error
          this.handleAuthError();
        }
        return Promise.reject(error);
      }
    );
  }

  private handleAuthError(): void {
    // Implement token refresh or redirect to login
    console.error("Authentication failed. Please re-authenticate.");
  }

  // Generic request methods
  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const response = await this.client.get(endpoint, { params });
    return response.data;
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await this.client.post(endpoint, data);
    return response.data;
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await this.client.put(endpoint, data);
    return response.data;
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await this.client.delete(endpoint);
    return response.data;
  }
}
```

### Campaign API Examples

```typescript
// examples/campaign-api.ts
import { MarcoPoloAPIClient } from "../lib/api-client";

export class CampaignAPI {
  private client: MarcoPoloAPIClient;

  constructor(client: MarcoPoloAPIClient) {
    this.client = client;
  }

  // Create a new campaign
  async createCampaign(campaignData: {
    name: string;
    description: string;
    channels: string[];
    audience: any;
    content: any;
    schedule: any;
  }) {
    try {
      const campaign = await this.client.post("/campaigns", campaignData);
      console.log("Campaign created successfully:", campaign);
      return campaign;
    } catch (error) {
      console.error("Failed to create campaign:", error);
      throw error;
    }
  }

  // Get all campaigns
  async getCampaigns(filters?: {
    status?: string;
    channel?: string;
    dateRange?: { start: string; end: string };
  }) {
    try {
      const campaigns = await this.client.get("/campaigns", filters);
      return campaigns;
    } catch (error) {
      console.error("Failed to fetch campaigns:", error);
      throw error;
    }
  }

  // Update campaign
  async updateCampaign(campaignId: string, updates: any) {
    try {
      const campaign = await this.client.put(
        `/campaigns/${campaignId}`,
        updates
      );
      return campaign;
    } catch (error) {
      console.error("Failed to update campaign:", error);
      throw error;
    }
  }

  // Launch campaign
  async launchCampaign(campaignId: string) {
    try {
      const result = await this.client.post(`/campaigns/${campaignId}/launch`);
      return result;
    } catch (error) {
      console.error("Failed to launch campaign:", error);
      throw error;
    }
  }

  // Pause campaign
  async pauseCampaign(campaignId: string) {
    try {
      const result = await this.client.post(`/campaigns/${campaignId}/pause`);
      return result;
    } catch (error) {
      console.error("Failed to pause campaign:", error);
      throw error;
    }
  }
}
```

## Authentication Examples

### JWT Token Management

```typescript
// lib/auth.ts
export class AuthManager {
  private token: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiry: number | null = null;

  // Login and get tokens
  async login(
    email: string,
    password: string
  ): Promise<{ token: string; refreshToken: string }> {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error("Login failed");
      }

      const data = await response.json();
      this.setTokens(data.token, data.refreshToken);
      return data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  // Set tokens and expiry
  private setTokens(token: string, refreshToken: string): void {
    this.token = token;
    this.refreshToken = refreshToken;

    // Decode token to get expiry
    const payload = JSON.parse(atob(token.split(".")[1]));
    this.tokenExpiry = payload.exp * 1000;

    // Store in localStorage
    localStorage.setItem("auth_token", token);
    localStorage.setItem("refresh_token", refreshToken);
  }

  // Check if token is expired
  isTokenExpired(): boolean {
    if (!this.tokenExpiry) return true;
    return Date.now() >= this.tokenExpiry - 60000; // 1 minute buffer
  }

  // Refresh token
  async refreshAuthToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error("No refresh token available");
    }

    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (!response.ok) {
        throw new Error("Token refresh failed");
      }

      const data = await response.json();
      this.setTokens(data.token, data.refreshToken);
      return data.token;
    } catch (error) {
      console.error("Token refresh error:", error);
      this.logout();
      throw error;
    }
  }

  // Get current token (refresh if needed)
  async getValidToken(): Promise<string> {
    if (!this.token || this.isTokenExpired()) {
      await this.refreshAuthToken();
    }
    return this.token!;
  }

  // Logout
  logout(): void {
    this.token = null;
    this.refreshToken = null;
    this.tokenExpiry = null;
    localStorage.removeItem("auth_token");
    localStorage.removeItem("refresh_token");
  }
}
```

## Campaign Management Examples

### Campaign Builder

```typescript
// examples/campaign-builder.ts
export class CampaignBuilder {
  private campaign: any = {};

  // Set campaign name
  setName(name: string): CampaignBuilder {
    this.campaign.name = name;
    return this;
  }

  // Set campaign description
  setDescription(description: string): CampaignBuilder {
    this.campaign.description = description;
    return this;
  }

  // Add channels
  addChannels(channels: string[]): CampaignBuilder {
    this.campaign.channels = channels;
    return this;
  }

  // Set audience
  setAudience(audience: {
    demographics?: any;
    behaviors?: any;
    interests?: any;
    customSegments?: any[];
  }): CampaignBuilder {
    this.campaign.audience = audience;
    return this;
  }

  // Set content
  setContent(content: {
    subject?: string;
    body?: string;
    images?: string[];
    links?: string[];
    personalization?: any;
  }): CampaignBuilder {
    this.campaign.content = content;
    return this;
  }

  // Set schedule
  setSchedule(schedule: {
    startDate: string;
    endDate?: string;
    timezone: string;
    frequency?: string;
    sendTime?: string;
  }): CampaignBuilder {
    this.campaign.schedule = schedule;
    return this;
  }

  // Set budget
  setBudget(budget: {
    total: number;
    daily?: number;
    currency: string;
  }): CampaignBuilder {
    this.campaign.budget = budget;
    return this;
  }

  // Enable A/B testing
  enableABTesting(config: {
    testType: "subject" | "content" | "audience" | "sendTime";
    variants: any[];
    testSize: number;
    duration: number;
    winningCriteria: "openRate" | "clickRate" | "conversionRate";
  }): CampaignBuilder {
    this.campaign.abTesting = config;
    return this;
  }

  // Build the campaign
  build(): any {
    // Validate required fields
    if (!this.campaign.name) {
      throw new Error("Campaign name is required");
    }
    if (!this.campaign.channels || this.campaign.channels.length === 0) {
      throw new Error("At least one channel is required");
    }
    if (!this.campaign.audience) {
      throw new Error("Audience configuration is required");
    }
    if (!this.campaign.content) {
      throw new Error("Content configuration is required");
    }
    if (!this.campaign.schedule) {
      throw new Error("Schedule configuration is required");
    }

    return { ...this.campaign };
  }
}

// Usage example
const campaign = new CampaignBuilder()
  .setName("Summer Sale Campaign")
  .setDescription("Promote summer sale with 20% discount")
  .addChannels(["email", "sms"])
  .setAudience({
    demographics: { age: "25-45", location: "US" },
    behaviors: { lastPurchase: "30days" },
    interests: ["fashion", "beauty"],
  })
  .setContent({
    subject: "Summer Sale - 20% Off Everything!",
    body: "Don't miss our biggest sale of the year...",
    personalization: { firstName: true, lastName: true },
  })
  .setSchedule({
    startDate: "2024-06-01T09:00:00Z",
    timezone: "America/New_York",
    sendTime: "09:00",
  })
  .setBudget({
    total: 5000,
    daily: 500,
    currency: "USD",
  })
  .enableABTesting({
    testType: "subject",
    variants: [
      { subject: "Summer Sale - 20% Off Everything!" },
      { subject: "Limited Time: 20% Off Summer Collection" },
    ],
    testSize: 0.2,
    duration: 7,
    winningCriteria: "openRate",
  })
  .build();
```

## Analytics Examples

### Analytics Data Processing

```typescript
// examples/analytics-processor.ts
export class AnalyticsProcessor {
  private data: any[] = [];

  // Process raw analytics data
  processAnalyticsData(rawData: any[]): any {
    this.data = rawData;

    return {
      summary: this.generateSummary(),
      trends: this.analyzeTrends(),
      insights: this.generateInsights(),
      recommendations: this.generateRecommendations(),
    };
  }

  // Generate summary statistics
  private generateSummary(): any {
    const total = this.data.length;
    const totalImpressions = this.data.reduce(
      (sum, item) => sum + item.impressions,
      0
    );
    const totalClicks = this.data.reduce((sum, item) => sum + item.clicks, 0);
    const totalConversions = this.data.reduce(
      (sum, item) => sum + item.conversions,
      0
    );
    const totalRevenue = this.data.reduce((sum, item) => sum + item.revenue, 0);

    return {
      totalRecords: total,
      totalImpressions,
      totalClicks,
      totalConversions,
      totalRevenue,
      averageCTR: totalClicks / totalImpressions,
      averageConversionRate: totalConversions / totalClicks,
      averageRevenue: totalRevenue / totalConversions,
    };
  }

  // Analyze trends
  private analyzeTrends(): any {
    const dailyData = this.groupByDate();
    const trends = [];

    for (const [date, data] of Object.entries(dailyData)) {
      const dayData = data as any[];
      trends.push({
        date,
        impressions: dayData.reduce((sum, item) => sum + item.impressions, 0),
        clicks: dayData.reduce((sum, item) => sum + item.clicks, 0),
        conversions: dayData.reduce((sum, item) => sum + item.conversions, 0),
        revenue: dayData.reduce((sum, item) => sum + item.revenue, 0),
      });
    }

    return trends.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  // Generate insights
  private generateInsights(): any[] {
    const insights = [];

    // Top performing campaigns
    const campaignPerformance = this.groupByCampaign();
    const topCampaigns = Object.entries(campaignPerformance)
      .map(([campaign, data]) => ({
        campaign,
        performance: this.calculateCampaignPerformance(data as any[]),
      }))
      .sort((a, b) => b.performance.score - a.performance.score)
      .slice(0, 5);

    insights.push({
      type: "top_performers",
      title: "Top Performing Campaigns",
      data: topCampaigns,
      description: "These campaigns are driving the best results",
    });

    // Channel performance
    const channelPerformance = this.groupByChannel();
    const channelInsights = Object.entries(channelPerformance)
      .map(([channel, data]) => ({
        channel,
        performance: this.calculateChannelPerformance(data as any[]),
      }))
      .sort((a, b) => b.performance.score - a.performance.score);

    insights.push({
      type: "channel_performance",
      title: "Channel Performance Analysis",
      data: channelInsights,
      description: "Compare performance across different marketing channels",
    });

    return insights;
  }

  // Generate recommendations
  private generateRecommendations(): any[] {
    const recommendations = [];
    const summary = this.generateSummary();

    // CTR recommendations
    if (summary.averageCTR < 0.02) {
      recommendations.push({
        type: "ctr_improvement",
        priority: "high",
        title: "Improve Click-Through Rate",
        description:
          "Your CTR is below industry average. Consider A/B testing subject lines and content.",
        actions: [
          "Test different subject lines",
          "Improve email content quality",
          "Segment your audience better",
          "Optimize send times",
        ],
      });
    }

    // Conversion rate recommendations
    if (summary.averageConversionRate < 0.05) {
      recommendations.push({
        type: "conversion_optimization",
        priority: "high",
        title: "Optimize Conversion Rate",
        description:
          "Your conversion rate could be improved. Focus on landing page optimization.",
        actions: [
          "Improve landing page design",
          "Add social proof elements",
          "Simplify checkout process",
          "Test different offers",
        ],
      });
    }

    return recommendations;
  }

  // Helper methods
  private groupByDate(): Record<string, any[]> {
    return this.data.reduce((groups, item) => {
      const date = new Date(item.date).toISOString().split("T")[0];
      if (!groups[date]) groups[date] = [];
      groups[date].push(item);
      return groups;
    }, {} as Record<string, any[]>);
  }

  private groupByCampaign(): Record<string, any[]> {
    return this.data.reduce((groups, item) => {
      if (!groups[item.campaignId]) groups[item.campaignId] = [];
      groups[item.campaignId].push(item);
      return groups;
    }, {} as Record<string, any[]>);
  }

  private groupByChannel(): Record<string, any[]> {
    return this.data.reduce((groups, item) => {
      if (!groups[item.channel]) groups[item.channel] = [];
      groups[item.channel].push(item);
      return groups;
    }, {} as Record<string, any[]>);
  }

  private calculateCampaignPerformance(data: any[]): any {
    const totalImpressions = data.reduce(
      (sum, item) => sum + item.impressions,
      0
    );
    const totalClicks = data.reduce((sum, item) => sum + item.clicks, 0);
    const totalConversions = data.reduce(
      (sum, item) => sum + item.conversions,
      0
    );
    const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);

    return {
      impressions: totalImpressions,
      clicks: totalClicks,
      conversions: totalConversions,
      revenue: totalRevenue,
      ctr: totalClicks / totalImpressions,
      conversionRate: totalConversions / totalClicks,
      score:
        (totalClicks / totalImpressions) *
        (totalConversions / totalClicks) *
        (totalRevenue / totalConversions),
    };
  }

  private calculateChannelPerformance(data: any[]): any {
    return this.calculateCampaignPerformance(data);
  }
}
```

## Webhook Examples

### Webhook Handler

```typescript
// examples/webhook-handler.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export class WebhookHandler {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  // Verify webhook signature
  verifySignature(payload: string, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac("sha256", this.secret)
      .update(payload)
      .digest("hex");

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  // Handle webhook events
  async handleWebhook(request: NextRequest): Promise<NextResponse> {
    try {
      const payload = await request.text();
      const signature = request.headers.get("x-marcopolo-signature");

      if (!signature || !this.verifySignature(payload, signature)) {
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }

      const event = JSON.parse(payload);

      switch (event.type) {
        case "campaign.launched":
          await this.handleCampaignLaunched(event.data);
          break;
        case "campaign.completed":
          await this.handleCampaignCompleted(event.data);
          break;
        case "campaign.paused":
          await this.handleCampaignPaused(event.data);
          break;
        case "user.registered":
          await this.handleUserRegistered(event.data);
          break;
        case "analytics.updated":
          await this.handleAnalyticsUpdated(event.data);
          break;
        default:
          console.log("Unknown event type:", event.type);
      }

      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Webhook error:", error);
      return NextResponse.json(
        { error: "Webhook processing failed" },
        { status: 500 }
      );
    }
  }

  // Event handlers
  private async handleCampaignLaunched(data: any): Promise<void> {
    console.log("Campaign launched:", data.campaignId);
    // Implement campaign launched logic
    // e.g., send notifications, update status, etc.
  }

  private async handleCampaignCompleted(data: any): Promise<void> {
    console.log("Campaign completed:", data.campaignId);
    // Implement campaign completed logic
    // e.g., generate reports, send summaries, etc.
  }

  private async handleCampaignPaused(data: any): Promise<void> {
    console.log("Campaign paused:", data.campaignId);
    // Implement campaign paused logic
    // e.g., notify stakeholders, update dashboards, etc.
  }

  private async handleUserRegistered(data: any): Promise<void> {
    console.log("User registered:", data.userId);
    // Implement user registered logic
    // e.g., send welcome email, create default settings, etc.
  }

  private async handleAnalyticsUpdated(data: any): Promise<void> {
    console.log("Analytics updated:", data.campaignId);
    // Implement analytics updated logic
    // e.g., update dashboards, trigger alerts, etc.
  }
}
```

## Custom Integration Examples

### Salesforce Integration

```typescript
// examples/salesforce-integration.ts
export class SalesforceIntegration {
  private accessToken: string;
  private instanceUrl: string;

  constructor(accessToken: string, instanceUrl: string) {
    this.accessToken = accessToken;
    this.instanceUrl = instanceUrl;
  }

  // Sync leads from Salesforce
  async syncLeads(): Promise<any[]> {
    try {
      const response = await fetch(
        `${this.instanceUrl}/services/data/v52.0/query/?q=SELECT Id,FirstName,LastName,Email,Company FROM Lead WHERE Email != null`,
        {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch leads from Salesforce");
      }

      const data = await response.json();
      return data.records.map((lead) => ({
        id: lead.Id,
        firstName: lead.FirstName,
        lastName: lead.LastName,
        email: lead.Email,
        company: lead.Company,
        source: "salesforce",
      }));
    } catch (error) {
      console.error("Salesforce sync error:", error);
      throw error;
    }
  }

  // Create lead in Salesforce
  async createLead(leadData: {
    firstName: string;
    lastName: string;
    email: string;
    company?: string;
  }): Promise<any> {
    try {
      const response = await fetch(
        `${this.instanceUrl}/services/data/v52.0/sobjects/Lead`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(leadData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create lead in Salesforce");
      }

      return await response.json();
    } catch (error) {
      console.error("Salesforce lead creation error:", error);
      throw error;
    }
  }

  // Update lead in Salesforce
  async updateLead(leadId: string, updates: any): Promise<any> {
    try {
      const response = await fetch(
        `${this.instanceUrl}/services/data/v52.0/sobjects/Lead/${leadId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updates),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update lead in Salesforce");
      }

      return await response.json();
    } catch (error) {
      console.error("Salesforce lead update error:", error);
      throw error;
    }
  }
}
```

## Error Handling Examples

### Comprehensive Error Handling

```typescript
// examples/error-handler.ts
export class ErrorHandler {
  // Handle API errors
  static handleAPIError(error: any): {
    message: string;
    code: string;
    details?: any;
  } {
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 400:
          return {
            message: "Bad Request: Please check your input data",
            code: "BAD_REQUEST",
            details: data,
          };
        case 401:
          return {
            message: "Unauthorized: Please check your authentication",
            code: "UNAUTHORIZED",
            details: data,
          };
        case 403:
          return {
            message:
              "Forbidden: You don't have permission to perform this action",
            code: "FORBIDDEN",
            details: data,
          };
        case 404:
          return {
            message: "Not Found: The requested resource was not found",
            code: "NOT_FOUND",
            details: data,
          };
        case 429:
          return {
            message: "Rate Limited: Too many requests. Please try again later",
            code: "RATE_LIMITED",
            details: data,
          };
        case 500:
          return {
            message: "Internal Server Error: Please try again later",
            code: "INTERNAL_ERROR",
            details: data,
          };
        default:
          return {
            message: `Server Error: ${status}`,
            code: "SERVER_ERROR",
            details: data,
          };
      }
    } else if (error.request) {
      // Request was made but no response received
      return {
        message: "Network Error: Unable to connect to the server",
        code: "NETWORK_ERROR",
        details: error.request,
      };
    } else {
      // Something else happened
      return {
        message: error.message || "Unknown Error",
        code: "UNKNOWN_ERROR",
        details: error,
      };
    }
  }

  // Handle validation errors
  static handleValidationError(error: any): {
    message: string;
    field: string;
    code: string;
  } {
    if (error.name === "ValidationError") {
      return {
        message: error.message,
        field: error.path || "unknown",
        code: "VALIDATION_ERROR",
      };
    }

    return {
      message: "Validation failed",
      field: "unknown",
      code: "VALIDATION_ERROR",
    };
  }

  // Handle authentication errors
  static handleAuthError(error: any): {
    message: string;
    code: string;
    action?: string;
  } {
    if (error.code === "TOKEN_EXPIRED") {
      return {
        message: "Your session has expired. Please log in again.",
        code: "TOKEN_EXPIRED",
        action: "REFRESH_TOKEN",
      };
    }

    if (error.code === "INVALID_CREDENTIALS") {
      return {
        message: "Invalid email or password",
        code: "INVALID_CREDENTIALS",
        action: "RETRY_LOGIN",
      };
    }

    return {
      message: "Authentication failed",
      code: "AUTH_ERROR",
      action: "REFRESH_TOKEN",
    };
  }

  // Log error for monitoring
  static logError(error: any, context?: any): void {
    const errorInfo = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack,
        code: error.code,
      },
      context,
    };

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("Error logged:", errorInfo);
    }

    // Send to monitoring service in production
    if (process.env.NODE_ENV === "production") {
      // Send to Sentry, LogRocket, or other monitoring service
      // Example: Sentry.captureException(error, { extra: context });
    }
  }
}
```

---

_These code examples are regularly updated to reflect API changes and best practices. For the latest versions, visit our documentation website._
