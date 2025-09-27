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


// Advanced Analytics Types for MarcoPolo Marketing Assistant

export type MetricType =
  | "impression"
  | "click"
  | "conversion"
  | "engagement"
  | "cost"
  | "revenue"
  | "reach"
  | "frequency"
  | "bounce"
  | "unsubscribe"
  | "complaint";

export type ReportType =
  | "performance"
  | "channel"
  | "audience"
  | "custom"
  | "comparison"
  | "trend";

export type AlertCondition =
  | "greater_than"
  | "less_than"
  | "equals"
  | "changes_by"
  | "percentage_change";

export interface AnalyticsMetric {
  id: string;
  campaignAnalyticsId: string;
  metricType: MetricType;
  channel?: string;
  value: number;
  timestamp: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface AnalyticsReport {
  id: string;
  campaignAnalyticsId: string;
  reportType: ReportType;
  title: string;
  description?: string;
  data: ReportData;
  filters?: ReportFilters;
  generatedAt: Date;
  expiresAt?: Date;
  createdAt: Date;
}

export interface ReportData {
  summary: ReportSummary;
  charts: ChartData[];
  tables: TableData[];
  insights: ReportInsight[];
  recommendations: string[];
}

export interface ReportSummary {
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalCost: number;
  totalRevenue: number;
  overallROI: number;
  overallCTR: number;
  overallConversionRate: number;
  period: {
    start: Date;
    end: Date;
  };
}

export interface ChartData {
  id: string;
  type: "line" | "bar" | "pie" | "area" | "scatter";
  title: string;
  description?: string;
  data: ChartDataPoint[];
  options?: ChartOptions;
}

export interface ChartDataPoint {
  x: string | number | Date;
  y: number;
  label?: string;
  metadata?: Record<string, any>;
}

export interface ChartOptions {
  xAxisLabel?: string;
  yAxisLabel?: string;
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
  stacked?: boolean;
}

export interface TableData {
  id: string;
  title: string;
  headers: string[];
  rows: TableRow[];
  summary?: TableSummary;
}

export interface TableRow {
  id: string;
  data: (string | number)[];
  metadata?: Record<string, any>;
}

export interface TableSummary {
  totals?: (string | number)[];
  averages?: (string | number)[];
  percentages?: (string | number)[];
}

export interface ReportInsight {
  id: string;
  type: "positive" | "negative" | "neutral" | "warning";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  actionable: boolean;
  suggestions?: string[];
}

export interface ReportFilters {
  dateRange: {
    start: Date;
    end: Date;
  };
  channels?: string[];
  metrics?: MetricType[];
  audience?: {
    demographics?: Record<string, any>;
    behaviors?: Record<string, any>;
  };
  custom?: Record<string, any>;
}

export interface AnalyticsAlert {
  id: string;
  userId: string;
  campaignId?: string;
  name: string;
  description?: string;
  metric: MetricType;
  condition: AlertCondition;
  threshold: number;
  isActive: boolean;
  lastTriggered?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnalyticsCache {
  id: string;
  cacheKey: string;
  data: any;
  expiresAt: Date;
  createdAt: Date;
}

// Advanced Analytics Dashboard Types
export interface AnalyticsDashboard {
  id: string;
  userId: string;
  name: string;
  description?: string;
  widgets: DashboardWidget[];
  layout: DashboardLayout;
  filters: DashboardFilters;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardWidget {
  id: string;
  type: "metric" | "chart" | "table" | "alert" | "custom";
  title: string;
  position: WidgetPosition;
  size: WidgetSize;
  config: WidgetConfig;
  data?: any;
}

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetSize {
  width: number;
  height: number;
}

export interface WidgetConfig {
  metricType?: MetricType;
  chartType?: ChartData["type"];
  timeRange?: string;
  aggregation?: "sum" | "avg" | "min" | "max" | "count";
  filters?: Record<string, any>;
  refreshInterval?: number;
}

export interface DashboardLayout {
  columns: number;
  rows: number;
  breakpoints: Record<string, LayoutBreakpoint>;
}

export interface LayoutBreakpoint {
  columns: number;
  widgetSizes: Record<string, WidgetSize>;
}

export interface DashboardFilters {
  global: Record<string, any>;
  perWidget: Record<string, Record<string, any>>;
}

// Analytics Export Types
export interface AnalyticsExport {
  id: string;
  userId: string;
  campaignId?: string;
  format: "csv" | "xlsx" | "pdf" | "json";
  data: ExportData;
  filters: ReportFilters;
  status: "pending" | "processing" | "completed" | "failed";
  downloadUrl?: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface ExportData {
  metrics: AnalyticsMetric[];
  reports: AnalyticsReport[];
  summary: ReportSummary;
  metadata: Record<string, any>;
}

// Real-time Analytics Types
export interface RealtimeAnalytics {
  campaignId: string;
  metrics: RealtimeMetric[];
  lastUpdate: Date;
  isStreaming: boolean;
}

export interface RealtimeMetric {
  type: MetricType;
  channel?: string;
  value: number;
  change: number;
  changePercent: number;
  trend: "up" | "down" | "stable";
  timestamp: Date;
}

// Analytics API Request/Response Types
export interface AnalyticsRequest {
  campaignId?: string;
  userId?: string;
  filters: ReportFilters;
  metrics: MetricType[];
  aggregation?: "hourly" | "daily" | "weekly" | "monthly";
  includeChannels?: boolean;
  includeCrossChannel?: boolean;
}

export interface AnalyticsResponse {
  data: AnalyticsMetric[];
  summary: ReportSummary;
  charts: ChartData[];
  insights: ReportInsight[];
  recommendations: string[];
  metadata: {
    totalRecords: number;
    generatedAt: Date;
    cacheHit: boolean;
  };
}

// Analytics Comparison Types
export interface AnalyticsComparison {
  id: string;
  name: string;
  campaigns: string[];
  metrics: MetricType[];
  comparisonData: ComparisonData;
  insights: ComparisonInsight[];
  createdAt: Date;
}

export interface ComparisonData {
  campaigns: CampaignComparison[];
  benchmarks: BenchmarkData;
  trends: TrendData[];
}

export interface CampaignComparison {
  campaignId: string;
  campaignName: string;
  metrics: Record<MetricType, number>;
  performance: "excellent" | "good" | "average" | "poor";
  rank: number;
}

export interface BenchmarkData {
  industry: Record<MetricType, number>;
  historical: Record<MetricType, number>;
  competitors: Record<MetricType, number>;
}

export interface TrendData {
  metric: MetricType;
  data: ChartDataPoint[];
  trend: "increasing" | "decreasing" | "stable";
  changePercent: number;
}

export interface ComparisonInsight {
  type: "performance" | "efficiency" | "opportunity" | "warning";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  actionable: boolean;
}

// Analytics Performance Types
export interface AnalyticsPerformance {
  campaignId: string;
  overallScore: number;
  grade: "A+" | "A" | "B+" | "B" | "C+" | "C" | "D" | "F";
  metrics: PerformanceMetric[];
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  recommendations: PerformanceRecommendation[];
  lastCalculated: Date;
}

export interface PerformanceMetric {
  type: MetricType;
  value: number;
  target?: number;
  benchmark: number;
  score: number;
  weight: number;
  status: "excellent" | "good" | "average" | "poor";
}

export interface PerformanceRecommendation {
  type: "optimization" | "budget" | "audience" | "content" | "timing";
  priority: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  expectedImpact: number;
  effort: "low" | "medium" | "high";
  timeline: string;
}
