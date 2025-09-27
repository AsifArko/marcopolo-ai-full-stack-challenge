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


// Multi-Channel Campaign Types for MarcoPolo Marketing Assistant

export type ChannelType =
  | "email"
  | "sms"
  | "push"
  | "whatsapp"
  | "facebook"
  | "instagram"
  | "google"
  | "shopify";

export type ChannelStatus =
  | "draft"
  | "scheduled"
  | "running"
  | "paused"
  | "completed"
  | "failed";

export type ChannelPriority = "low" | "medium" | "high" | "critical";

export interface ChannelConfig {
  id: string;
  type: ChannelType;
  name: string;
  enabled: boolean;
  priority: ChannelPriority;
  status: ChannelStatus;

  // Channel-specific settings
  settings: ChannelSettings;

  // Content configuration
  content: ChannelContent;

  // Scheduling
  schedule: ChannelSchedule;

  // Performance tracking
  performance: ChannelPerformance;

  // Error handling
  errorHandling: ChannelErrorHandling;

  // Metadata
  metadata: ChannelMetadata;
}

export interface ChannelSettings {
  // Email settings
  email?: {
    fromEmail: string;
    fromName: string;
    replyTo?: string;
    subject: string;
    templateId?: string;
    personalization: boolean;
    tracking: {
      opens: boolean;
      clicks: boolean;
      unsubscribes: boolean;
    };
  };

  // SMS settings
  sms?: {
    fromNumber: string;
    messageType: "text" | "mms";
    deliveryReport: boolean;
    optOutMessage: string;
    characterLimit: number;
  };

  // Push notification settings
  push?: {
    title: string;
    body: string;
    icon?: string;
    image?: string;
    actionUrl?: string;
    sound?: string;
    badge?: number;
    priority: "low" | "normal" | "high";
    ttl: number; // Time to live in seconds
  };

  // WhatsApp settings
  whatsapp?: {
    fromNumber: string;
    messageType: "text" | "template" | "media";
    templateId?: string;
    language: string;
    mediaUrl?: string;
    caption?: string;
  };

  // Social media settings
  social?: {
    platform: "facebook" | "instagram" | "google";
    adAccountId?: string;
    campaignId?: string;
    adSetId?: string;
    targeting: Record<string, any>;
    budget: number;
    bidStrategy: string;
  };

  // E-commerce settings
  ecommerce?: {
    platform: "shopify";
    storeId: string;
    productIds?: string[];
    collectionIds?: string[];
    discountCode?: string;
  };
}

export interface ChannelContent {
  // Text content
  text?: {
    headline?: string;
    body: string;
    callToAction?: string;
    footer?: string;
  };

  // Media content
  media?: {
    images?: string[];
    videos?: string[];
    audio?: string[];
    documents?: string[];
  };

  // Template content
  template?: {
    id: string;
    variables: Record<string, any>;
    customizations: Record<string, any>;
  };

  // Personalization
  personalization?: {
    enabled: boolean;
    variables: string[];
    fallbacks: Record<string, string>;
  };

  // A/B testing
  abTesting?: {
    enabled: boolean;
    variants: Array<{
      id: string;
      name: string;
      content: Partial<ChannelContent>;
      weight: number;
    }>;
  };
}

export interface ChannelSchedule {
  // Timing
  timing: {
    type: "immediate" | "scheduled" | "recurring";
    scheduledAt?: Date;
    timezone: string;
    recurring?: {
      frequency: "daily" | "weekly" | "monthly";
      interval: number;
      daysOfWeek?: number[];
      daysOfMonth?: number[];
      endDate?: Date;
    };
  };

  // Dependencies
  dependencies: {
    channels: string[]; // Channel IDs that must complete first
    conditions: Array<{
      type: "performance" | "time" | "user_action";
      threshold?: number;
      operator?: "greater_than" | "less_than" | "equals";
    }>;
  };

  // Optimization
  optimization: {
    enabled: boolean;
    strategy: "time_based" | "audience_based" | "performance_based";
    parameters: Record<string, any>;
  };
}

export interface ChannelPerformance {
  // Metrics
  metrics: {
    sent?: number;
    delivered?: number;
    opened?: number;
    clicked?: number;
    converted?: number;
    bounced?: number;
    unsubscribed?: number;
    complained?: number;
  };

  // Rates
  rates: {
    deliveryRate?: number;
    openRate?: number;
    clickRate?: number;
    conversionRate?: number;
    bounceRate?: number;
    unsubscribeRate?: number;
    complaintRate?: number;
  };

  // Costs
  costs: {
    totalCost?: number;
    costPerMessage?: number;
    costPerClick?: number;
    costPerConversion?: number;
    roi?: number;
  };

  // Timestamps
  timestamps: {
    firstSent?: Date;
    lastSent?: Date;
    lastUpdated?: Date;
  };
}

export interface ChannelErrorHandling {
  // Retry logic
  retry: {
    enabled: boolean;
    maxAttempts: number;
    backoffStrategy: "linear" | "exponential" | "fixed";
    backoffDelay: number; // in milliseconds
  };

  // Fallback channels
  fallbacks: {
    enabled: boolean;
    channels: string[]; // Channel IDs to use as fallbacks
    conditions: Array<{
      type: "delivery_failure" | "performance_threshold" | "error_rate";
      threshold?: number;
    }>;
  };

  // Error notifications
  notifications: {
    enabled: boolean;
    recipients: string[];
    channels: ("email" | "sms" | "slack" | "webhook")[];
    thresholds: {
      errorRate: number;
      failureCount: number;
    };
  };

  // Error tracking
  tracking: {
    enabled: boolean;
    logLevel: "error" | "warning" | "info" | "debug";
    retentionDays: number;
  };
}

export interface ChannelMetadata {
  // Creation info
  created: {
    by: string;
    at: Date;
    version: string;
  };

  // Last modified
  modified: {
    by: string;
    at: Date;
    changes: string[];
  };

  // Tags and categorization
  tags: string[];
  category: string;

  // Compliance
  compliance: {
    gdpr: boolean;
    ccpa: boolean;
    canSpam: boolean;
    tcpa: boolean;
  };

  // Custom fields
  customFields: Record<string, any>;
}

// Multi-channel campaign coordination
export interface MultiChannelCampaign {
  id: string;
  name: string;
  description: string;

  // Channels
  channels: ChannelConfig[];

  // Coordination strategy
  strategy: {
    type: "sequential" | "parallel" | "conditional" | "optimized";
    parameters: Record<string, any>;
  };

  // Overall performance
  performance: {
    totalSent: number;
    totalDelivered: number;
    totalOpened: number;
    totalClicked: number;
    totalConverted: number;
    overallROI: number;
  };

  // Status
  status: "draft" | "scheduled" | "running" | "paused" | "completed" | "failed";

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

// Channel template system
export interface ChannelTemplate {
  id: string;
  name: string;
  description: string;
  channelType: ChannelType;

  // Template content
  content: {
    structure: Record<string, any>;
    variables: Array<{
      name: string;
      type: "text" | "number" | "date" | "boolean" | "array";
      required: boolean;
      defaultValue?: any;
      description: string;
    }>;
    examples: Record<string, any>[];
  };

  // Settings
  settings: {
    category: string;
    industry: string[];
    useCase: string[];
    complexity: "simple" | "intermediate" | "advanced";
  };

  // Performance data
  performance: {
    usageCount: number;
    avgPerformance: ChannelPerformance;
    rating: number;
  };

  // Metadata
  metadata: {
    created: Date;
    updated: Date;
    author: string;
    version: string;
    tags: string[];
  };
}

// Channel analytics and reporting
export interface ChannelAnalytics {
  channelId: string;
  campaignId: string;

  // Time series data
  timeSeries: Array<{
    timestamp: Date;
    metrics: ChannelPerformance["metrics"];
    rates: ChannelPerformance["rates"];
    costs: ChannelPerformance["costs"];
  }>;

  // Audience insights
  audience: {
    demographics: Record<string, any>;
    behavior: Record<string, any>;
    preferences: Record<string, any>;
  };

  // Performance insights
  insights: {
    bestPerformingContent: string[];
    optimalSendTimes: string[];
    audienceSegments: Array<{
      segment: string;
      performance: ChannelPerformance;
    }>;
    recommendations: string[];
  };

  // Comparison data
  comparison: {
    previousCampaigns: ChannelPerformance[];
    industryBenchmarks: ChannelPerformance;
    competitorAnalysis: Record<string, any>;
  };
}

// Channel delivery and tracking
export interface ChannelDelivery {
  id: string;
  channelId: string;
  campaignId: string;

  // Delivery details
  delivery: {
    status: "pending" | "sent" | "delivered" | "failed" | "bounced";
    timestamp: Date;
    provider: string;
    providerId: string;
    cost: number;
  };

  // Tracking data
  tracking: {
    opens: Array<{
      timestamp: Date;
      userAgent?: string;
      ipAddress?: string;
      location?: string;
    }>;
    clicks: Array<{
      timestamp: Date;
      url: string;
      userAgent?: string;
      ipAddress?: string;
      location?: string;
    }>;
    conversions: Array<{
      timestamp: Date;
      value: number;
      source: string;
      metadata: Record<string, any>;
    }>;
  };

  // Error information
  errors: Array<{
    code: string;
    message: string;
    timestamp: Date;
    retryable: boolean;
  }>;
}
