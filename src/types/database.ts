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


// Database model types
export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DataSourceConnection {
  id: string;
  userId: string;
  sourceType: 'gtm' | 'facebook' | 'shopify';
  status: 'active' | 'inactive' | 'error';
  connectionData: Record<string, any>;
  lastSync?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatSession {
  id: string;
  userId: string;
  title?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Campaign {
  id: string;
  userId: string;
  sessionId?: string;
  name: string;
  data: CampaignData;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

// Campaign data structure
export interface CampaignData {
  channels: ChannelConfig[];
  audience: AudienceConfig;
  timing: TimingConfig;
  content: ContentConfig;
  analytics?: AnalyticsConfig;
}

export interface ChannelConfig {
  type: 'email' | 'sms' | 'push' | 'whatsapp';
  enabled: boolean;
  priority: number;
  settings: Record<string, any>;
}

export interface AudienceConfig {
  segments: string[];
  demographics?: Record<string, any>;
  behavior?: Record<string, any>;
  preferences?: Record<string, any>;
}

export interface TimingConfig {
  schedule?: {
    type: 'immediate' | 'scheduled' | 'recurring';
    datetime?: Date;
    timezone?: string;
    recurrence?: string;
  };
  frequency?: {
    maxPerDay?: number;
    maxPerWeek?: number;
    cooldownHours?: number;
  };
}

export interface ContentConfig {
  personalization: boolean;
  templates: Record<string, any>;
  variables: Record<string, any>;
  aiGenerated: boolean;
}

export interface AnalyticsConfig {
  tracking: boolean;
  goals: string[];
  metrics: string[];
  attribution?: Record<string, any>;
}

// Template types
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html: string;
  text?: string;
  variables: Record<string, any>;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SMSTemplate {
  id: string;
  name: string;
  message: string;
  variables: Record<string, any>;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PushTemplate {
  id: string;
  name: string;
  title: string;
  body: string;
  actions?: Record<string, any>;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  language: string;
  category: string;
  components: Record<string, any>;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

// Campaign execution types
export interface EmailCampaign {
  id: string;
  campaignId: string;
  subject: string;
  content: string;
  recipients: string[];
  schedule?: Record<string, any>;
  templateId?: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SMSCampaign {
  id: string;
  campaignId: string;
  message: string;
  recipients: string[];
  schedule?: Record<string, any>;
  templateId?: string;
  provider: 'twilio' | 'sendgrid' | 'aws-sns';
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PushCampaign {
  id: string;
  campaignId: string;
  title: string;
  body: string;
  recipients: string[];
  schedule?: Record<string, any>;
  actions?: Record<string, any>;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface WhatsAppCampaign {
  id: string;
  campaignId: string;
  message: string;
  recipients: string[];
  schedule?: Record<string, any>;
  templateId?: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MultiChannelCampaign {
  id: string;
  campaignId: string;
  name: string;
  channels: ChannelConfig[];
  sequence?: Record<string, any>;
  coordination?: Record<string, any>;
  schedule?: Record<string, any>;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

// Analytics types
export interface CampaignAnalytics {
  id: string;
  campaignId: string;
  metrics: Record<string, any>;
  channelBreakdown?: Record<string, any>;
  crossChannelInteractions?: Record<string, any>;
  overallPerformance?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  actions?: Record<string, any>;
  read: boolean;
  persistent: boolean;
  createdAt: Date;
}
