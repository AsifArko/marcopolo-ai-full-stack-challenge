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


// Campaign Types for MarcoPolo Marketing Assistant

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "running"
  | "completed"
  | "failed"
  | "paused";
export type CampaignType =
  | "email"
  | "social"
  | "paid"
  | "content"
  | "retargeting"
  | "multi-channel";
export type ChannelType =
  | "email"
  | "facebook"
  | "instagram"
  | "google"
  | "shopify"
  | "sms"
  | "push"
  | "whatsapp";

export interface Campaign {
  id: string;
  userId: string;
  sessionId?: string;
  name: string;
  data: CampaignData;
  status: CampaignStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignData {
  // Basic Campaign Information
  type: CampaignType;
  description: string;
  objectives: string[];
  targetAudience: TargetAudience;

  // Channel Configuration
  channels: ChannelConfig[];

  // Content Strategy
  content: ContentStrategy;

  // Budget and Timeline
  budget: BudgetConfig;
  timeline: TimelineConfig;

  // Performance Metrics
  metrics: MetricsConfig;

  // AI Generation Context
  generationContext: GenerationContext;

  // Customization
  customizations: CampaignCustomization[];
}

export interface TargetAudience {
  demographics: {
    ageRange?: [number, number];
    gender?: string[];
    location?: string[];
    interests?: string[];
    behaviors?: string[];
  };
  psychographics: {
    values?: string[];
    lifestyle?: string[];
    personality?: string[];
  };
  technographics: {
    devices?: string[];
    platforms?: string[];
    usage?: string[];
  };
  customSegments?: AudienceSegment[];
}

export interface AudienceSegment {
  id: string;
  name: string;
  description: string;
  criteria: Record<string, any>;
  size?: number;
  source: "gtm" | "facebook" | "shopify" | "custom";
}

export interface ChannelConfig {
  type: ChannelType;
  enabled: boolean;
  priority: number;
  settings: ChannelSettings;
  content: ChannelContent;
  schedule?: ScheduleConfig;
}

export interface ChannelSettings {
  // Email settings
  email?: {
    fromName: string;
    fromEmail: string;
    replyTo?: string;
    templateId?: string;
    personalization?: boolean;
  };

  // Social media settings
  social?: {
    platforms: string[];
    hashtags?: string[];
    mentions?: string[];
    linkTracking?: boolean;
  };

  // Paid advertising settings
  paid?: {
    adAccountId?: string;
    campaignId?: string;
    budget?: number;
    bidStrategy?: string;
    targeting?: Record<string, any>;
  };

  // SMS settings
  sms?: {
    provider: string;
    senderId?: string;
    templateId?: string;
    optOutMessage?: string;
  };

  // Push notification settings
  push?: {
    platforms: string[];
    sound?: string;
    badge?: number;
    deepLink?: string;
  };

  // WhatsApp settings
  whatsapp?: {
    businessAccountId?: string;
    templateId?: string;
    language?: string;
  };
}

export interface ChannelContent {
  headline?: string;
  body?: string;
  callToAction?: string;
  media?: MediaAsset[];
  variations?: ContentVariation[];
}

export interface MediaAsset {
  type: "image" | "video" | "gif" | "audio";
  url: string;
  alt?: string;
  caption?: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface ContentVariation {
  id: string;
  name: string;
  content: Partial<ChannelContent>;
  testGroup?: string;
}

export interface ScheduleConfig {
  startDate: Date;
  endDate?: Date;
  timezone: string;
  frequency?: "once" | "daily" | "weekly" | "monthly";
  intervals?: ScheduleInterval[];
}

export interface ScheduleInterval {
  dayOfWeek?: number; // 0-6 (Sunday-Saturday)
  hour: number; // 0-23
  minute: number; // 0-59
}

export interface ContentStrategy {
  keyMessages: string[];
  tone: string;
  brandVoice: string;
  creativeDirection: string;
  contentPillars: ContentPillar[];
  assetRequirements: AssetRequirement[];
}

export interface ContentPillar {
  id: string;
  name: string;
  description: string;
  percentage: number; // How much of content should focus on this pillar
}

export interface AssetRequirement {
  type: "image" | "video" | "copy" | "audio";
  description: string;
  specifications: Record<string, any>;
  quantity: number;
}

export interface BudgetConfig {
  total: number;
  currency: string;
  allocation: BudgetAllocation[];
  constraints: BudgetConstraint[];
}

export interface BudgetAllocation {
  channel: ChannelType;
  amount: number;
  percentage: number;
  priority: number;
}

export interface BudgetConstraint {
  type: "daily" | "weekly" | "monthly" | "total";
  limit: number;
  action: "pause" | "reduce" | "notify";
}

export interface TimelineConfig {
  phases: CampaignPhase[];
  milestones: Milestone[];
  dependencies: Dependency[];
}

export interface CampaignPhase {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  status: "planned" | "active" | "completed" | "skipped";
  deliverables: string[];
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  targetDate: Date;
  status: "pending" | "completed" | "overdue";
  dependencies?: string[];
}

export interface Dependency {
  id: string;
  from: string; // Phase or milestone ID
  to: string; // Phase or milestone ID
  type:
    | "finish-to-start"
    | "start-to-start"
    | "finish-to-finish"
    | "start-to-finish";
}

export interface MetricsConfig {
  primary: Metric[];
  secondary: Metric[];
  custom: CustomMetric[];
  reporting: ReportingConfig;
}

export interface Metric {
  id: string;
  name: string;
  description: string;
  type: "count" | "rate" | "value" | "duration";
  channel?: ChannelType;
  target?: number;
  source: "gtm" | "facebook" | "shopify" | "custom";
}

export interface CustomMetric {
  id: string;
  name: string;
  description: string;
  formula: string;
  variables: string[];
}

export interface ReportingConfig {
  frequency: "real-time" | "hourly" | "daily" | "weekly" | "monthly";
  recipients: string[];
  format: "email" | "dashboard" | "api";
  alerts: AlertConfig[];
}

export interface AlertConfig {
  metric: string;
  condition: "greater_than" | "less_than" | "equals" | "changes_by";
  threshold: number;
  action: "email" | "sms" | "webhook";
  recipients: string[];
}

export interface GenerationContext {
  dataSources: DataSourceContext[];
  userProfile: UserProfileContext;
  businessContext: BusinessContext;
  marketContext: MarketContext;
  promptTemplate: string;
  aiModel: string;
  generationParams: Record<string, any>;
}

export interface DataSourceContext {
  type: "gtm" | "facebook" | "shopify";
  status: "active" | "inactive" | "error";
  lastSync?: Date;
  dataSummary: string;
  insights: string[];
  recommendations: string[];
}

export interface UserProfileContext {
  businessType: string;
  industry: string;
  companySize: string;
  experience: string;
  preferences: Record<string, any>;
}

export interface BusinessContext {
  goals: string[];
  challenges: string[];
  strengths: string[];
  opportunities: string[];
  brandValues: string[];
  competitiveAdvantage: string[];
}

export interface MarketContext {
  trends: string[];
  seasonality: string[];
  competitorAnalysis: CompetitorInfo[];
  marketSize: string;
  growthRate: string;
}

export interface CompetitorInfo {
  name: string;
  strengths: string[];
  weaknesses: string[];
  strategies: string[];
  marketShare?: number;
}

export interface CampaignCustomization {
  id: string;
  type: "content" | "audience" | "budget" | "schedule" | "channel";
  field: string;
  value: any;
  reason: string;
  appliedAt: Date;
  appliedBy: string;
}

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  industry?: string[];
  businessType?: string[];
  template: Partial<CampaignData>;
  variables: TemplateVariable[];
  popularity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateVariable {
  id: string;
  name: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  required: boolean;
  defaultValue?: any;
  options?: any[];
  description: string;
}

export interface CampaignPreview {
  id: string;
  campaignId: string;
  channel: ChannelType;
  content: ChannelContent;
  metadata: PreviewMetadata;
  generatedAt: Date;
}

export interface PreviewMetadata {
  device: string;
  platform: string;
  audience: string;
  estimatedReach: number;
  estimatedCost: number;
  estimatedEngagement: number;
}

export interface CampaignAnalytics {
  id: string;
  campaignId: string;
  metrics: CampaignMetrics;
  channelBreakdown: ChannelMetrics[];
  crossChannelInteractions: CrossChannelInteraction[];
  overallPerformance: OverallPerformance;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  revenue: number;
  engagement: number;
  reach: number;
  frequency: number;
  ctr: number; // Click-through rate
  cpc: number; // Cost per click
  cpa: number; // Cost per acquisition
  roas: number; // Return on ad spend
  roi: number; // Return on investment
}

export interface ChannelMetrics {
  channel: ChannelType;
  metrics: CampaignMetrics;
  performance: "excellent" | "good" | "average" | "poor";
  recommendations: string[];
}

export interface CrossChannelInteraction {
  channels: ChannelType[];
  interactionType: "sequential" | "simultaneous" | "complementary";
  lift: number;
  attribution: number;
}

export interface OverallPerformance {
  score: number; // 0-100
  grade: "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F";
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

// Campaign Generation Request/Response Types
export interface CampaignGenerationRequest {
  userId: string;
  sessionId?: string;
  prompt: string;
  context: GenerationContext;
  templateId?: string;
  customizations?: Partial<CampaignData>;
}

export interface CampaignGenerationResponse {
  campaign: Campaign;
  previews: CampaignPreview[];
  recommendations: string[];
  warnings: string[];
  nextSteps: string[];
}

// Campaign Validation Types
export interface CampaignValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: ValidationSuggestion[];
}

export interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
  suggestion?: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  impact: "low" | "medium" | "high";
}

export interface ValidationSuggestion {
  field: string;
  suggestion: string;
  reason: string;
  impact: "low" | "medium" | "high";
}

// Campaign History Types
export interface CampaignHistoryEntry {
  id: string;
  campaignId: string;
  action:
    | "created"
    | "updated"
    | "launched"
    | "paused"
    | "completed"
    | "failed";
  changes?: Record<string, any>;
  metadata: Record<string, any>;
  timestamp: Date;
  userId: string;
}

export interface CampaignHistory {
  campaignId: string;
  entries: CampaignHistoryEntry[];
  totalEntries: number;
  lastUpdated: Date;
}
