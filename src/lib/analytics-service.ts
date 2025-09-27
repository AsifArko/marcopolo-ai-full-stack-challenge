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


// Advanced Analytics Service for MarcoPolo Marketing Assistant

import { PrismaClient } from "@prisma/client";
import {
  AnalyticsMetric,
  AnalyticsReport,
  AnalyticsAlert,
  AnalyticsCache,
  AnalyticsRequest,
  AnalyticsResponse,
  ReportData,
  ChartData,
  ReportInsight,
  RealtimeAnalytics,
  RealtimeMetric,
  AnalyticsComparison,
  AnalyticsPerformance,
  PerformanceMetric,
  PerformanceRecommendation,
  MetricType,
  ReportType,
  AlertCondition,
} from "@/types/analytics";
import { CacheUtils } from "./redis-service";

const prisma = new PrismaClient();

export class AnalyticsService {
  /**
   * Collect and store analytics metrics
   */
  static async collectMetric(data: {
    campaignId: string;
    metricType: MetricType;
    value: number;
    channel?: string;
    metadata?: Record<string, any>;
  }): Promise<AnalyticsMetric> {
    // Get or create campaign analytics
    let campaignAnalytics = await prisma.campaignAnalytics.findUnique({
      where: { campaignId: data.campaignId },
    });

    if (!campaignAnalytics) {
      campaignAnalytics = await prisma.campaignAnalytics.create({
        data: {
          campaignId: data.campaignId,
          metrics: {},
          channelBreakdown: {},
          crossChannelInteractions: {},
          overallPerformance: {},
        },
      });
    }

    // Create the metric
    const metric = await prisma.analyticsMetric.create({
      data: {
        campaignAnalyticsId: campaignAnalytics.id,
        metricType: data.metricType,
        channel: data.channel,
        value: data.value,
        metadata: data.metadata,
      },
    });

    // Update campaign analytics summary
    await this.updateCampaignAnalyticsSummary(campaignAnalytics.id);

    // Invalidate cache for this campaign
    await CacheUtils.invalidateAnalyticsCache(data.campaignId);

    return metric;
  }

  /**
   * Batch collect multiple metrics
   */
  static async collectMetricsBatch(
    metrics: Array<{
      campaignId: string;
      metricType: MetricType;
      value: number;
      channel?: string;
      metadata?: Record<string, any>;
    }>
  ): Promise<AnalyticsMetric[]> {
    const results: AnalyticsMetric[] = [];

    for (const metricData of metrics) {
      const metric = await this.collectMetric(metricData);
      results.push(metric);
    }

    return results;
  }

  /**
   * Get analytics data with filtering
   */
  static async getAnalytics(
    request: AnalyticsRequest
  ): Promise<AnalyticsResponse> {
    const {
      campaignId,
      userId,
      filters,
      metrics,
      aggregation = "daily",
    } = request;

    // Try to get cached data first
    const cachedData = await CacheUtils.getCachedAnalytics(request);
    if (cachedData) {
      return {
        ...cachedData,
        metadata: {
          ...cachedData.metadata,
          cacheHit: true,
        },
      };
    }

    // Build query conditions
    const where: any = {};

    if (campaignId) {
      where.campaignAnalytics = {
        campaignId: campaignId,
      };
    }

    if (userId) {
      where.campaignAnalytics = {
        ...where.campaignAnalytics,
        campaign: {
          userId: userId,
        },
      };
    }

    if (filters.dateRange) {
      where.timestamp = {
        gte: filters.dateRange.start,
        lte: filters.dateRange.end,
      };
    }

    if (metrics.length > 0) {
      where.metricType = {
        in: metrics,
      };
    }

    if (filters.channels && filters.channels.length > 0) {
      where.channel = {
        in: filters.channels,
      };
    }

    // Get metrics data
    const metricsData = await prisma.analyticsMetric.findMany({
      where,
      orderBy: { timestamp: "asc" },
      include: {
        campaignAnalytics: {
          include: {
            campaign: true,
          },
        },
      },
    });

    // Generate summary
    const summary = this.generateSummary(metricsData, filters);

    // Generate charts
    const charts = this.generateCharts(metricsData, aggregation);

    // Generate insights
    const insights = this.generateInsights(metricsData, summary);

    // Generate recommendations
    const recommendations = this.generateRecommendations(insights);

    const analyticsResponse: AnalyticsResponse = {
      data: metricsData,
      summary,
      charts,
      insights,
      recommendations,
      metadata: {
        totalRecords: metricsData.length,
        generatedAt: new Date(),
        cacheHit: false,
      },
    };

    // Cache the response
    await CacheUtils.cacheAnalytics(request, analyticsResponse, 5); // 5 minutes

    return analyticsResponse;
  }

  /**
   * Generate analytics report
   */
  static async generateReport(data: {
    campaignAnalyticsId: string;
    reportType: ReportType;
    title: string;
    description?: string;
    filters?: any;
  }): Promise<AnalyticsReport> {
    const { campaignAnalyticsId, reportType, title, description, filters } =
      data;

    // Get metrics for the report
    const metrics = await prisma.analyticsMetric.findMany({
      where: {
        campaignAnalyticsId,
        ...(filters?.dateRange && {
          timestamp: {
            gte: filters.dateRange.start,
            lte: filters.dateRange.end,
          },
        }),
      },
      orderBy: { timestamp: "asc" },
    });

    // Generate report data
    const reportData: ReportData = {
      summary: this.generateSummary(metrics, filters),
      charts: this.generateCharts(metrics, "daily"),
      tables: this.generateTables(metrics),
      insights: this.generateInsights(
        metrics,
        this.generateSummary(metrics, filters)
      ),
      recommendations: this.generateRecommendations(
        this.generateInsights(metrics, this.generateSummary(metrics, filters))
      ),
    };

    // Create report
    const report = await prisma.analyticsReport.create({
      data: {
        campaignAnalyticsId,
        reportType,
        title,
        description,
        data: reportData,
        filters,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    return report;
  }

  /**
   * Create analytics alert
   */
  static async createAlert(data: {
    userId: string;
    campaignId?: string;
    name: string;
    description?: string;
    metric: MetricType;
    condition: AlertCondition;
    threshold: number;
  }): Promise<AnalyticsAlert> {
    const alert = await prisma.analyticsAlert.create({
      data: {
        userId: data.userId,
        campaignId: data.campaignId,
        name: data.name,
        description: data.description,
        metric: data.metric,
        condition: data.condition,
        threshold: data.threshold,
      },
    });

    return alert;
  }

  /**
   * Check and trigger alerts
   */
  static async checkAlerts(): Promise<void> {
    const activeAlerts = await prisma.analyticsAlert.findMany({
      where: { isActive: true },
    });

    for (const alert of activeAlerts) {
      const shouldTrigger = await this.evaluateAlert(alert);

      if (shouldTrigger) {
        await this.triggerAlert(alert);
      }
    }
  }

  /**
   * Get real-time analytics
   */
  static async getRealtimeAnalytics(
    campaignId: string
  ): Promise<RealtimeAnalytics> {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const metrics = await prisma.analyticsMetric.findMany({
      where: {
        campaignAnalytics: {
          campaignId: campaignId,
        },
        timestamp: {
          gte: oneHourAgo,
        },
      },
      orderBy: { timestamp: "desc" },
    });

    const realtimeMetrics: RealtimeMetric[] = [];
    const metricGroups = this.groupMetricsByType(metrics);

    for (const [metricType, metricData] of Object.entries(metricGroups)) {
      const latest = metricData[0];
      const previous = metricData[1] || { value: 0 };

      const change = latest.value - previous.value;
      const changePercent =
        previous.value > 0 ? (change / previous.value) * 100 : 0;

      realtimeMetrics.push({
        type: metricType as MetricType,
        channel: latest.channel || undefined,
        value: latest.value,
        change,
        changePercent,
        trend: change > 0 ? "up" : change < 0 ? "down" : "stable",
        timestamp: latest.timestamp,
      });
    }

    return {
      campaignId,
      metrics: realtimeMetrics,
      lastUpdate: now,
      isStreaming: true,
    };
  }

  /**
   * Cache analytics data
   */
  static async cacheAnalyticsData(
    key: string,
    data: any,
    ttlMinutes: number = 60
  ): Promise<void> {
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await prisma.analyticsCache.upsert({
      where: { cacheKey: key },
      update: {
        data,
        expiresAt,
      },
      create: {
        cacheKey: key,
        data,
        expiresAt,
      },
    });
  }

  /**
   * Get cached analytics data
   */
  static async getCachedAnalyticsData(key: string): Promise<any | null> {
    const cached = await prisma.analyticsCache.findUnique({
      where: { cacheKey: key },
    });

    if (!cached || cached.expiresAt < new Date()) {
      return null;
    }

    return cached.data;
  }

  /**
   * Export analytics data
   */
  static async exportAnalytics(data: {
    userId: string;
    campaignId?: string;
    format: "csv" | "xlsx" | "pdf" | "json";
    filters: any;
  }): Promise<string> {
    const { userId, campaignId, format, filters } = data;

    // Get analytics data
    const analyticsData = await this.getAnalytics({
      campaignId,
      userId,
      filters,
      metrics: ["impression", "click", "conversion", "cost", "revenue"],
      aggregation: "daily",
    });

    // Generate export file based on format
    const exportData = this.formatExportData(analyticsData, format);

    // In a real implementation, you would save this to a file storage service
    // and return a download URL
    const exportId = `export_${Date.now()}`;

    // Cache the export data
    await this.cacheAnalyticsData(`export_${exportId}`, exportData, 24 * 60); // 24 hours

    return exportId;
  }

  // Private helper methods

  private static async updateCampaignAnalyticsSummary(
    campaignAnalyticsId: string
  ): Promise<void> {
    const metrics = await prisma.analyticsMetric.findMany({
      where: { campaignAnalyticsId },
      orderBy: { timestamp: "desc" },
    });

    const summary = this.generateSummary(metrics, {});
    const channelBreakdown = this.generateChannelBreakdown(metrics);
    const crossChannelInteractions =
      this.generateCrossChannelInteractions(metrics);
    const overallPerformance = this.generateOverallPerformance(metrics);

    await prisma.campaignAnalytics.update({
      where: { id: campaignAnalyticsId },
      data: {
        metrics: summary,
        channelBreakdown,
        crossChannelInteractions,
        overallPerformance,
      },
    });
  }

  private static generateSummary(metrics: any[], filters: any): any {
    const summary: any = {
      totalImpressions: 0,
      totalClicks: 0,
      totalConversions: 0,
      totalCost: 0,
      totalRevenue: 0,
      overallROI: 0,
      overallCTR: 0,
      overallConversionRate: 0,
      period: {
        start: filters?.dateRange?.start || new Date(),
        end: filters?.dateRange?.end || new Date(),
      },
    };

    for (const metric of metrics) {
      switch (metric.metricType) {
        case "impression":
          summary.totalImpressions += metric.value;
          break;
        case "click":
          summary.totalClicks += metric.value;
          break;
        case "conversion":
          summary.totalConversions += metric.value;
          break;
        case "cost":
          summary.totalCost += metric.value;
          break;
        case "revenue":
          summary.totalRevenue += metric.value;
          break;
      }
    }

    // Calculate derived metrics
    summary.overallCTR =
      summary.totalImpressions > 0
        ? (summary.totalClicks / summary.totalImpressions) * 100
        : 0;
    summary.overallConversionRate =
      summary.totalClicks > 0
        ? (summary.totalConversions / summary.totalClicks) * 100
        : 0;
    summary.overallROI =
      summary.totalCost > 0
        ? ((summary.totalRevenue - summary.totalCost) / summary.totalCost) * 100
        : 0;

    return summary;
  }

  private static generateCharts(
    metrics: any[],
    aggregation: string
  ): ChartData[] {
    const charts: ChartData[] = [];
    const metricGroups = this.groupMetricsByType(metrics);

    for (const [metricType, metricData] of Object.entries(metricGroups)) {
      const chartData: ChartData = {
        id: `${metricType}_chart`,
        type: "line",
        title: `${
          metricType.charAt(0).toUpperCase() + metricType.slice(1)
        } Over Time`,
        data: metricData.map((metric, index) => ({
          x: metric.timestamp,
          y: metric.value,
          label: metric.channel || metricType,
        })),
        options: {
          xAxisLabel: "Time",
          yAxisLabel: metricType.charAt(0).toUpperCase() + metricType.slice(1),
          showLegend: true,
          showGrid: true,
        },
      };

      charts.push(chartData);
    }

    return charts;
  }

  private static generateTables(metrics: any[]): any[] {
    // Implementation for generating table data
    return [];
  }

  private static generateInsights(
    metrics: any[],
    summary: any
  ): ReportInsight[] {
    const insights: ReportInsight[] = [];

    // Generate insights based on metrics and summary
    if (summary.overallCTR > 5) {
      insights.push({
        id: "high_ctr",
        type: "positive",
        title: "High Click-Through Rate",
        description: `Your CTR of ${summary.overallCTR.toFixed(
          1
        )}% is above industry average`,
        impact: "high",
        actionable: true,
        suggestions: [
          "Consider increasing budget",
          "Expand to similar audiences",
        ],
      });
    }

    if (summary.overallConversionRate < 2) {
      insights.push({
        id: "low_conversion",
        type: "negative",
        title: "Low Conversion Rate",
        description: `Your conversion rate of ${summary.overallConversionRate.toFixed(
          1
        )}% is below industry average`,
        impact: "high",
        actionable: true,
        suggestions: [
          "Optimize landing pages",
          "Improve targeting",
          "A/B test ad copy",
        ],
      });
    }

    return insights;
  }

  private static generateRecommendations(insights: ReportInsight[]): string[] {
    const recommendations: string[] = [];

    for (const insight of insights) {
      if (insight.actionable && insight.suggestions) {
        recommendations.push(...insight.suggestions);
      }
    }

    return recommendations;
  }

  private static generateChannelBreakdown(metrics: any[]): any {
    const breakdown: any = {};
    const channelGroups = this.groupMetricsByChannel(metrics);

    for (const [channel, channelMetrics] of Object.entries(channelGroups)) {
      breakdown[channel] = this.generateSummary(channelMetrics as any[], {});
    }

    return breakdown;
  }

  private static generateCrossChannelInteractions(metrics: any[]): any {
    // Implementation for cross-channel interaction analysis
    return {};
  }

  private static generateOverallPerformance(metrics: any[]): any {
    const summary = this.generateSummary(metrics, {});

    let score = 0;
    let grade = "F";

    // Calculate performance score based on various metrics
    if (summary.overallCTR > 3) score += 25;
    if (summary.overallConversionRate > 2) score += 25;
    if (summary.overallROI > 100) score += 25;
    if (summary.totalRevenue > summary.totalCost * 2) score += 25;

    if (score >= 90) grade = "A+";
    else if (score >= 80) grade = "A";
    else if (score >= 70) grade = "B+";
    else if (score >= 60) grade = "B";
    else if (score >= 50) grade = "C+";
    else if (score >= 40) grade = "C";
    else if (score >= 30) grade = "D";

    return {
      score,
      grade,
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
    };
  }

  private static groupMetricsByType(metrics: any[]): Record<string, any[]> {
    const groups: Record<string, any[]> = {};

    for (const metric of metrics) {
      if (!groups[metric.metricType]) {
        groups[metric.metricType] = [];
      }
      groups[metric.metricType].push(metric);
    }

    return groups;
  }

  private static groupMetricsByChannel(metrics: any[]): Record<string, any[]> {
    const groups: Record<string, any[]> = {};

    for (const metric of metrics) {
      const channel = metric.channel || "unknown";
      if (!groups[channel]) {
        groups[channel] = [];
      }
      groups[channel].push(metric);
    }

    return groups;
  }

  private static async evaluateAlert(alert: any): Promise<boolean> {
    // Implementation for evaluating alert conditions
    return false;
  }

  private static async triggerAlert(alert: any): Promise<void> {
    // Implementation for triggering alerts
    await prisma.analyticsAlert.update({
      where: { id: alert.id },
      data: { lastTriggered: new Date() },
    });
  }

  private static formatExportData(
    analyticsData: AnalyticsResponse,
    format: string
  ): any {
    // Implementation for formatting export data based on format
    return analyticsData;
  }
}
