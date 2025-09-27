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


// Test data fixtures for campaigns
export const mockCampaigns = [
  {
    id: "campaign-1",
    name: "Summer Sale Campaign",
    description: "Promotional campaign for summer products",
    status: "active",
    channels: ["email", "sms"],
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-15"),
    userId: "user-123",
  },
  {
    id: "campaign-2",
    name: "Holiday Special",
    description: "Holiday season promotional campaign",
    status: "draft",
    channels: ["email", "push"],
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-20"),
    userId: "user-123",
  },
  {
    id: "campaign-3",
    name: "Product Launch",
    description: "New product announcement campaign",
    status: "completed",
    channels: ["email", "sms", "push"],
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-25"),
    userId: "user-123",
  },
];

// Test data fixtures for analytics metrics
export const mockAnalyticsMetrics = [
  {
    id: "metric-1",
    campaignId: "campaign-1",
    metricType: "impressions",
    value: 1000,
    channel: "email",
    timestamp: new Date("2024-01-15T10:00:00Z"),
    metadata: { source: "email_provider" },
  },
  {
    id: "metric-2",
    campaignId: "campaign-1",
    metricType: "clicks",
    value: 50,
    channel: "email",
    timestamp: new Date("2024-01-15T10:00:00Z"),
    metadata: { source: "email_provider" },
  },
  {
    id: "metric-3",
    campaignId: "campaign-1",
    metricType: "conversions",
    value: 5,
    channel: "email",
    timestamp: new Date("2024-01-15T10:00:00Z"),
    metadata: { source: "email_provider" },
  },
];

// Test data fixtures for users
export const mockUsers = [
  {
    id: "user-123",
    email: "test@example.com",
    name: "Test User",
    image: "https://example.com/avatar.jpg",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "user-456",
    email: "admin@example.com",
    name: "Admin User",
    image: "https://example.com/admin-avatar.jpg",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-15"),
  },
];

// Test data fixtures for data sources
export const mockDataSources = [
  {
    id: "source-1",
    name: "Customer Database",
    type: "database",
    status: "connected",
    userId: "user-123",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-15"),
    config: {
      host: "localhost",
      port: 5432,
      database: "customers",
    },
  },
  {
    id: "source-2",
    name: "Email Provider",
    type: "email",
    status: "connected",
    userId: "user-123",
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-20"),
    config: {
      apiKey: "test-api-key",
      provider: "sendgrid",
    },
  },
];

// Test data fixtures for performance metrics
export const mockPerformanceMetrics = [
  {
    id: "perf-1",
    userId: "user-123",
    metricType: "page_load_time",
    value: 1200,
    timestamp: new Date("2024-01-15T10:00:00Z"),
    metadata: {
      page: "/dashboard",
      browser: "chrome",
      device: "desktop",
    },
  },
  {
    id: "perf-2",
    userId: "user-123",
    metricType: "api_response_time",
    value: 300,
    timestamp: new Date("2024-01-15T10:00:00Z"),
    metadata: {
      endpoint: "/api/campaigns",
      method: "GET",
    },
  },
];

// Test data fixtures for AI chat messages
export const mockChatMessages = [
  {
    id: "msg-1",
    userId: "user-123",
    content: "Create a campaign for our new product launch",
    role: "user",
    timestamp: new Date("2024-01-15T10:00:00Z"),
  },
  {
    id: "msg-2",
    userId: "user-123",
    content:
      "I'll help you create a campaign for your new product launch. Let me gather some information about your product and target audience.",
    role: "assistant",
    timestamp: new Date("2024-01-15T10:01:00Z"),
  },
];

// Test data fixtures for multi-channel campaigns
export const mockMultiChannelCampaigns = [
  {
    id: "mcc-1",
    name: "Multi-Channel Holiday Campaign",
    description: "Holiday campaign across multiple channels",
    channels: [
      { type: "email", config: { subject: "Holiday Special" } },
      { type: "sms", config: { message: "Check out our holiday deals!" } },
      {
        type: "push",
        config: { title: "Holiday Sale", body: "Up to 50% off!" },
      },
    ],
    status: "active",
    userId: "user-123",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-15"),
  },
];

// Test data fixtures for streaming analytics
export const mockStreamingAnalytics = [
  {
    id: "stream-1",
    campaignId: "campaign-1",
    metricType: "real_time_impressions",
    value: 150,
    timestamp: new Date("2024-01-15T10:00:00Z"),
    channel: "email",
  },
  {
    id: "stream-2",
    campaignId: "campaign-1",
    metricType: "real_time_clicks",
    value: 8,
    timestamp: new Date("2024-01-15T10:00:00Z"),
    channel: "email",
  },
];
