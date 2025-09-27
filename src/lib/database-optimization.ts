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


// Database Optimization Service

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class DatabaseOptimizationService {
  /**
   * Optimize analytics queries with proper pagination and filtering
   */
  static async getOptimizedAnalyticsMetrics(params: {
    campaignAnalyticsId?: string;
    metricType?: string;
    channel?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
    orderBy?: "timestamp" | "value" | "createdAt";
    orderDirection?: "asc" | "desc";
  }) {
    const {
      campaignAnalyticsId,
      metricType,
      channel,
      startDate,
      endDate,
      limit = 1000,
      offset = 0,
      orderBy = "timestamp",
      orderDirection = "desc",
    } = params;

    // Build optimized where clause
    const where: any = {};

    if (campaignAnalyticsId) {
      where.campaignAnalyticsId = campaignAnalyticsId;
    }

    if (metricType) {
      where.metricType = metricType;
    }

    if (channel) {
      where.channel = channel;
    }

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = startDate;
      if (endDate) where.timestamp.lte = endDate;
    }

    // Use raw query for better performance on large datasets
    const query = `
      SELECT 
        id,
        "campaignAnalyticsId",
        "metricType",
        channel,
        value,
        timestamp,
        metadata,
        "createdAt"
      FROM analytics_metrics
      ${
        Object.keys(where).length > 0
          ? "WHERE " + this.buildWhereClause(where)
          : ""
      }
      ORDER BY ${orderBy} ${orderDirection.toUpperCase()}
      LIMIT ${limit} OFFSET ${offset}
    `;

    return await prisma.$queryRawUnsafe(query);
  }

  /**
   * Get aggregated analytics data efficiently
   */
  static async getAggregatedAnalytics(params: {
    campaignAnalyticsId?: string;
    metricType?: string;
    channel?: string;
    startDate?: Date;
    endDate?: Date;
    groupBy: "hour" | "day" | "week" | "month";
  }) {
    const {
      campaignAnalyticsId,
      metricType,
      channel,
      startDate,
      endDate,
      groupBy,
    } = params;

    let dateTrunc: string;
    switch (groupBy) {
      case "hour":
        dateTrunc = "strftime('%Y-%m-%d %H:00:00', timestamp)";
        break;
      case "day":
        dateTrunc = "strftime('%Y-%m-%d', timestamp)";
        break;
      case "week":
        dateTrunc = "strftime('%Y-W%W', timestamp)";
        break;
      case "month":
        dateTrunc = "strftime('%Y-%m', timestamp)";
        break;
      default:
        dateTrunc = "strftime('%Y-%m-%d', timestamp)";
    }

    const whereConditions: string[] = [];
    const queryParams: any[] = [];

    if (campaignAnalyticsId) {
      whereConditions.push('"campaignAnalyticsId" = ?');
      queryParams.push(campaignAnalyticsId);
    }

    if (metricType) {
      whereConditions.push('"metricType" = ?');
      queryParams.push(metricType);
    }

    if (channel) {
      whereConditions.push("channel = ?");
      queryParams.push(channel);
    }

    if (startDate) {
      whereConditions.push("timestamp >= ?");
      queryParams.push(startDate.toISOString());
    }

    if (endDate) {
      whereConditions.push("timestamp <= ?");
      queryParams.push(endDate.toISOString());
    }

    const whereClause =
      whereConditions.length > 0
        ? "WHERE " + whereConditions.join(" AND ")
        : "";

    const query = `
      SELECT 
        ${dateTrunc} as period,
        "metricType",
        channel,
        COUNT(*) as count,
        SUM(value) as total_value,
        AVG(value) as avg_value,
        MIN(value) as min_value,
        MAX(value) as max_value
      FROM analytics_metrics
      ${whereClause}
      GROUP BY period, "metricType", channel
      ORDER BY period DESC
    `;

    return await prisma.$queryRawUnsafe(query, ...queryParams);
  }

  /**
   * Get campaign performance summary efficiently
   */
  static async getCampaignPerformanceSummary(campaignId: string) {
    const query = `
      SELECT 
        c.id,
        c.name,
        c.status,
        c."createdAt",
        c."updatedAt",
        ca.metrics,
        ca."channelBreakdown",
        ca."overallPerformance",
        COUNT(am.id) as total_metrics,
        SUM(CASE WHEN am."metricType" = 'impression' THEN am.value ELSE 0 END) as total_impressions,
        SUM(CASE WHEN am."metricType" = 'click' THEN am.value ELSE 0 END) as total_clicks,
        SUM(CASE WHEN am."metricType" = 'conversion' THEN am.value ELSE 0 END) as total_conversions,
        SUM(CASE WHEN am."metricType" = 'cost' THEN am.value ELSE 0 END) as total_cost,
        SUM(CASE WHEN am."metricType" = 'revenue' THEN am.value ELSE 0 END) as total_revenue
      FROM campaigns c
      LEFT JOIN campaign_analytics ca ON c.id = ca."campaignId"
      LEFT JOIN analytics_metrics am ON ca.id = am."campaignAnalyticsId"
      WHERE c.id = ?
      GROUP BY c.id, c.name, c.status, c."createdAt", c."updatedAt", ca.metrics, ca."channelBreakdown", ca."overallPerformance"
    `;

    const result = await prisma.$queryRawUnsafe(query, campaignId);
    return result[0] || null;
  }

  /**
   * Get user analytics summary efficiently
   */
  static async getUserAnalyticsSummary(
    userId: string,
    dateRange?: { start: Date; end: Date }
  ) {
    let whereClause = 'WHERE c."userId" = ?';
    const queryParams = [userId];

    if (dateRange) {
      whereClause += " AND am.timestamp >= ? AND am.timestamp <= ?";
      queryParams.push(
        dateRange.start.toISOString(),
        dateRange.end.toISOString()
      );
    }

    const query = `
      SELECT 
        COUNT(DISTINCT c.id) as total_campaigns,
        COUNT(DISTINCT am.id) as total_metrics,
        SUM(CASE WHEN am."metricType" = 'impression' THEN am.value ELSE 0 END) as total_impressions,
        SUM(CASE WHEN am."metricType" = 'click' THEN am.value ELSE 0 END) as total_clicks,
        SUM(CASE WHEN am."metricType" = 'conversion' THEN am.value ELSE 0 END) as total_conversions,
        SUM(CASE WHEN am."metricType" = 'cost' THEN am.value ELSE 0 END) as total_cost,
        SUM(CASE WHEN am."metricType" = 'revenue' THEN am.value ELSE 0 END) as total_revenue,
        AVG(CASE WHEN am."metricType" = 'impression' THEN am.value ELSE NULL END) as avg_impressions,
        AVG(CASE WHEN am."metricType" = 'click' THEN am.value ELSE NULL END) as avg_clicks,
        AVG(CASE WHEN am."metricType" = 'conversion' THEN am.value ELSE NULL END) as avg_conversions
      FROM campaigns c
      LEFT JOIN campaign_analytics ca ON c.id = ca."campaignId"
      LEFT JOIN analytics_metrics am ON ca.id = am."campaignAnalyticsId"
      ${whereClause}
    `;

    const result = await prisma.$queryRawUnsafe(query, ...queryParams);
    return result[0] || null;
  }

  /**
   * Get top performing campaigns efficiently
   */
  static async getTopPerformingCampaigns(params: {
    userId?: string;
    limit?: number;
    metricType?: string;
    dateRange?: { start: Date; end: Date };
  }) {
    const { userId, limit = 10, metricType = "conversion", dateRange } = params;

    let whereClause = "WHERE 1=1";
    const queryParams: any[] = [];

    if (userId) {
      whereClause += ' AND c."userId" = ?';
      queryParams.push(userId);
    }

    if (dateRange) {
      whereClause += " AND am.timestamp >= ? AND am.timestamp <= ?";
      queryParams.push(
        dateRange.start.toISOString(),
        dateRange.end.toISOString()
      );
    }

    queryParams.push(metricType, limit);

    const query = `
      SELECT 
        c.id,
        c.name,
        c.status,
        c."createdAt",
        SUM(am.value) as total_${metricType},
        COUNT(am.id) as metric_count,
        AVG(am.value) as avg_${metricType}
      FROM campaigns c
      LEFT JOIN campaign_analytics ca ON c.id = ca."campaignId"
      LEFT JOIN analytics_metrics am ON ca.id = am."campaignAnalyticsId" AND am."metricType" = ?
      ${whereClause}
      GROUP BY c.id, c.name, c.status, c."createdAt"
      HAVING total_${metricType} > 0
      ORDER BY total_${metricType} DESC
      LIMIT ?
    `;

    return await prisma.$queryRawUnsafe(query, ...queryParams);
  }

  /**
   * Clean up old analytics data
   */
  static async cleanupOldAnalyticsData(olderThanDays: number = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

    // Delete old analytics metrics
    const deletedMetrics = await prisma.analyticsMetric.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    // Delete old analytics reports
    const deletedReports = await prisma.analyticsReport.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    // Delete old analytics cache
    const deletedCache = await prisma.analyticsCache.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return {
      deletedMetrics: deletedMetrics.count,
      deletedReports: deletedReports.count,
      deletedCache: deletedCache.count,
    };
  }

  /**
   * Get database performance statistics
   */
  static async getDatabaseStats() {
    const stats = await prisma.$queryRaw`
      SELECT 
        'analytics_metrics' as table_name,
        COUNT(*) as row_count,
        COUNT(DISTINCT "campaignAnalyticsId") as unique_campaigns,
        COUNT(DISTINCT "metricType") as unique_metric_types,
        COUNT(DISTINCT channel) as unique_channels,
        MIN(timestamp) as earliest_metric,
        MAX(timestamp) as latest_metric
      FROM analytics_metrics
      
      UNION ALL
      
      SELECT 
        'campaigns' as table_name,
        COUNT(*) as row_count,
        COUNT(DISTINCT "userId") as unique_users,
        COUNT(DISTINCT status) as unique_statuses,
        0 as unique_channels,
        MIN("createdAt") as earliest_metric,
        MAX("createdAt") as latest_metric
      FROM campaigns
      
      UNION ALL
      
      SELECT 
        'campaign_analytics' as table_name,
        COUNT(*) as row_count,
        COUNT(DISTINCT "campaignId") as unique_campaigns,
        0 as unique_metric_types,
        0 as unique_channels,
        MIN("createdAt") as earliest_metric,
        MAX("createdAt") as latest_metric
      FROM campaign_analytics
    `;

    return stats;
  }

  /**
   * Optimize database by running VACUUM and ANALYZE
   */
  static async optimizeDatabase() {
    try {
      // Run VACUUM to reclaim storage space
      await prisma.$executeRaw`VACUUM`;

      // Run ANALYZE to update statistics
      await prisma.$executeRaw`ANALYZE`;

      return { success: true, message: "Database optimization completed" };
    } catch (error) {
      console.error("Database optimization failed:", error);
      return { success: false, message: "Database optimization failed", error };
    }
  }

  /**
   * Build WHERE clause for raw queries
   */
  private static buildWhereClause(where: any): string {
    const conditions: string[] = [];

    for (const [key, value] of Object.entries(where)) {
      if (typeof value === "object" && value !== null) {
        if (value.gte !== undefined) {
          conditions.push(`${key} >= '${value.gte}'`);
        }
        if (value.lte !== undefined) {
          conditions.push(`${key} <= '${value.lte}'`);
        }
        if (value.gt !== undefined) {
          conditions.push(`${key} > '${value.gt}'`);
        }
        if (value.lt !== undefined) {
          conditions.push(`${key} < '${value.lt}'`);
        }
        if (value.in !== undefined) {
          const inValues = Array.isArray(value.in)
            ? value.in.map((v) => `'${v}'`).join(", ")
            : `'${value.in}'`;
          conditions.push(`${key} IN (${inValues})`);
        }
      } else {
        conditions.push(`${key} = '${value}'`);
      }
    }

    return conditions.join(" AND ");
  }
}
