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


// Performance Alerts System

import { PrismaClient } from "@prisma/client";
import { PerformanceMetrics } from "./performance-monitor";

const prisma = new PrismaClient();

export interface PerformanceAlert {
  id: string;
  userId: string;
  name: string;
  description?: string;
  metric: string;
  condition:
    | "greater_than"
    | "less_than"
    | "equals"
    | "changes_by"
    | "percentage_change";
  threshold: number;
  isActive: boolean;
  lastTriggered?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AlertThreshold {
  metric: string;
  warning: number;
  critical: number;
  description: string;
}

export class PerformanceAlertSystem {
  private static instance: PerformanceAlertSystem;
  private alertThresholds: AlertThreshold[] = [];
  private isMonitoring = false;

  private constructor() {
    this.initializeThresholds();
  }

  static getInstance(): PerformanceAlertSystem {
    if (!PerformanceAlertSystem.instance) {
      PerformanceAlertSystem.instance = new PerformanceAlertSystem();
    }
    return PerformanceAlertSystem.instance;
  }

  private initializeThresholds() {
    this.alertThresholds = [
      {
        metric: "lcp",
        warning: 2500,
        critical: 4000,
        description: "Largest Contentful Paint",
      },
      {
        metric: "fid",
        warning: 100,
        critical: 300,
        description: "First Input Delay",
      },
      {
        metric: "cls",
        warning: 0.1,
        critical: 0.25,
        description: "Cumulative Layout Shift",
      },
      {
        metric: "fcp",
        warning: 1800,
        critical: 3000,
        description: "First Contentful Paint",
      },
      {
        metric: "ttfb",
        warning: 600,
        critical: 1200,
        description: "Time to First Byte",
      },
      {
        metric: "pageLoadTime",
        warning: 3000,
        critical: 5000,
        description: "Page Load Time",
      },
      {
        metric: "memoryUsage",
        warning: 0.7,
        critical: 0.9,
        description: "Memory Usage Ratio",
      },
      {
        metric: "apiResponseTime",
        warning: 1000,
        critical: 3000,
        description: "API Response Time",
      },
    ];
  }

  /**
   * Start monitoring performance metrics
   */
  async startMonitoring(): Promise<void> {
    if (this.isMonitoring) return;

    this.isMonitoring = true;

    // Check alerts every 30 seconds
    setInterval(async () => {
      await this.checkAlerts();
    }, 30000);

    console.log("Performance alert monitoring started");
  }

  /**
   * Stop monitoring performance metrics
   */
  stopMonitoring(): void {
    this.isMonitoring = false;
    console.log("Performance alert monitoring stopped");
  }

  /**
   * Create a new performance alert
   */
  async createAlert(alertData: {
    userId: string;
    name: string;
    description?: string;
    metric: string;
    condition: string;
    threshold: number;
  }): Promise<PerformanceAlert> {
    const alert = await prisma.performanceAlert.create({
      data: {
        userId: alertData.userId,
        name: alertData.name,
        description: alertData.description,
        metric: alertData.metric,
        condition: alertData.condition,
        threshold: alertData.threshold,
        isActive: true,
      },
    });

    return alert;
  }

  /**
   * Update an existing alert
   */
  async updateAlert(
    alertId: string,
    updateData: Partial<{
      name: string;
      description: string;
      metric: string;
      condition: string;
      threshold: number;
      isActive: boolean;
    }>
  ): Promise<PerformanceAlert> {
    const alert = await prisma.performanceAlert.update({
      where: { id: alertId },
      data: updateData,
    });

    return alert;
  }

  /**
   * Delete an alert
   */
  async deleteAlert(alertId: string): Promise<void> {
    await prisma.performanceAlert.delete({
      where: { id: alertId },
    });
  }

  /**
   * Get alerts for a user
   */
  async getUserAlerts(userId: string): Promise<PerformanceAlert[]> {
    return await prisma.performanceAlert.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Get active alerts for a user
   */
  async getActiveAlerts(userId: string): Promise<PerformanceAlert[]> {
    return await prisma.performanceAlert.findMany({
      where: {
        userId,
        isActive: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Check all active alerts
   */
  private async checkAlerts(): Promise<void> {
    try {
      const activeAlerts = await prisma.performanceAlert.findMany({
        where: { isActive: true },
        include: { user: true },
      });

      for (const alert of activeAlerts) {
        await this.evaluateAlert(alert);
      }
    } catch (error) {
      console.error("Error checking alerts:", error);
    }
  }

  /**
   * Evaluate a specific alert
   */
  private async evaluateAlert(alert: any): Promise<void> {
    try {
      // Get recent performance metrics for the user
      const recentMetrics = await prisma.performanceMetric.findFirst({
        where: {
          userId: alert.userId,
          timestamp: {
            gte: new Date(Date.now() - 5 * 60 * 1000), // Last 5 minutes
          },
        },
        orderBy: { timestamp: "desc" },
      });

      if (!recentMetrics) return;

      const shouldTrigger = this.evaluateCondition(
        recentMetrics,
        alert.metric,
        alert.condition,
        alert.threshold
      );

      if (shouldTrigger) {
        await this.triggerAlert(alert, recentMetrics);
      }
    } catch (error) {
      console.error(`Error evaluating alert ${alert.id}:`, error);
    }
  }

  /**
   * Evaluate alert condition
   */
  private evaluateCondition(
    metrics: any,
    metricName: string,
    condition: string,
    threshold: number
  ): boolean {
    const value = this.getMetricValue(metrics, metricName);
    if (value === null || value === undefined) return false;

    switch (condition) {
      case "greater_than":
        return value > threshold;
      case "less_than":
        return value < threshold;
      case "equals":
        return Math.abs(value - threshold) < 0.01;
      case "changes_by":
        // This would require comparing with previous value
        return false;
      case "percentage_change":
        // This would require comparing with previous value
        return false;
      default:
        return false;
    }
  }

  /**
   * Get metric value from performance metrics
   */
  private getMetricValue(metrics: any, metricName: string): number | null {
    switch (metricName) {
      case "lcp":
        return metrics.lcp;
      case "fid":
        return metrics.fid;
      case "cls":
        return metrics.cls;
      case "fcp":
        return metrics.fcp;
      case "ttfb":
        return metrics.ttfb;
      case "pageLoadTime":
        return metrics.pageLoadTime;
      case "memoryUsage":
        if (metrics.memoryUsage) {
          return (
            metrics.memoryUsage.usedJSHeapSize /
            metrics.memoryUsage.jsHeapSizeLimit
          );
        }
        return null;
      case "apiResponseTime":
        return metrics.resourceLoadTime;
      default:
        return null;
    }
  }

  /**
   * Trigger an alert
   */
  private async triggerAlert(alert: any, metrics: any): Promise<void> {
    try {
      // Update last triggered time
      await prisma.performanceAlert.update({
        where: { id: alert.id },
        data: { lastTriggered: new Date() },
      });

      // Send notification (email, webhook, etc.)
      await this.sendNotification(alert, metrics);

      // Log the alert
      console.log(
        `Performance alert triggered: ${alert.name} for user ${alert.userId}`
      );
    } catch (error) {
      console.error(`Error triggering alert ${alert.id}:`, error);
    }
  }

  /**
   * Send notification for triggered alert
   */
  private async sendNotification(alert: any, metrics: any): Promise<void> {
    // This would integrate with your notification system
    // For now, we'll just log it
    console.log(`Alert notification: ${alert.name}`, {
      userId: alert.userId,
      metric: alert.metric,
      threshold: alert.threshold,
      currentValue: this.getMetricValue(metrics, alert.metric),
      timestamp: new Date(),
    });

    // In a real implementation, you might:
    // - Send email notification
    // - Send webhook to monitoring service
    // - Send push notification
    // - Create incident ticket
  }

  /**
   * Get performance summary with alerts
   */
  async getPerformanceSummary(userId: string): Promise<{
    metrics: any;
    alerts: PerformanceAlert[];
    recommendations: string[];
  }> {
    const [metrics, alerts] = await Promise.all([
      this.getLatestMetrics(userId),
      this.getActiveAlerts(userId),
    ]);

    const recommendations = this.generateRecommendations(metrics, alerts);

    return {
      metrics,
      alerts,
      recommendations,
    };
  }

  /**
   * Get latest performance metrics for user
   */
  private async getLatestMetrics(userId: string): Promise<any> {
    return await prisma.performanceMetric.findFirst({
      where: { userId },
      orderBy: { timestamp: "desc" },
    });
  }

  /**
   * Generate performance recommendations
   */
  private generateRecommendations(
    metrics: any,
    alerts: PerformanceAlert[]
  ): string[] {
    const recommendations: string[] = [];

    if (!metrics) return recommendations;

    // Check against thresholds
    this.alertThresholds.forEach((threshold) => {
      const value = this.getMetricValue(metrics, threshold.metric);
      if (value !== null && value !== undefined) {
        if (value >= threshold.critical) {
          recommendations.push(
            `CRITICAL: ${threshold.description} is ${value} (threshold: ${threshold.critical})`
          );
        } else if (value >= threshold.warning) {
          recommendations.push(
            `WARNING: ${threshold.description} is ${value} (threshold: ${threshold.warning})`
          );
        }
      }
    });

    // Check for active alerts
    if (alerts.length > 0) {
      recommendations.push(
        `You have ${alerts.length} active performance alerts`
      );
    }

    return recommendations;
  }

  /**
   * Get alert statistics
   */
  async getAlertStatistics(userId?: string): Promise<{
    totalAlerts: number;
    activeAlerts: number;
    triggeredToday: number;
    topMetrics: Array<{ metric: string; count: number }>;
  }> {
    const where = userId ? { userId } : {};

    const [totalAlerts, activeAlerts, triggeredToday, topMetrics] =
      await Promise.all([
        prisma.performanceAlert.count({ where }),
        prisma.performanceAlert.count({ where: { ...where, isActive: true } }),
        prisma.performanceAlert.count({
          where: {
            ...where,
            lastTriggered: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
            },
          },
        }),
        prisma.performanceAlert.groupBy({
          by: ["metric"],
          where,
          _count: { metric: true },
          orderBy: { _count: { metric: "desc" } },
          take: 5,
        }),
      ]);

    return {
      totalAlerts,
      activeAlerts,
      triggeredToday,
      topMetrics: topMetrics.map((item) => ({
        metric: item.metric,
        count: item._count.metric,
      })),
    };
  }

  /**
   * Bulk create default alerts for a user
   */
  async createDefaultAlerts(userId: string): Promise<PerformanceAlert[]> {
    const defaultAlerts = [
      {
        name: "High LCP Alert",
        description: "Alert when Largest Contentful Paint exceeds 2.5 seconds",
        metric: "lcp",
        condition: "greater_than",
        threshold: 2500,
      },
      {
        name: "High FID Alert",
        description: "Alert when First Input Delay exceeds 100ms",
        metric: "fid",
        condition: "greater_than",
        threshold: 100,
      },
      {
        name: "High CLS Alert",
        description: "Alert when Cumulative Layout Shift exceeds 0.1",
        metric: "cls",
        condition: "greater_than",
        threshold: 0.1,
      },
      {
        name: "High Memory Usage Alert",
        description: "Alert when memory usage exceeds 80%",
        metric: "memoryUsage",
        condition: "greater_than",
        threshold: 0.8,
      },
    ];

    const alerts: PerformanceAlert[] = [];

    for (const alertData of defaultAlerts) {
      const alert = await this.createAlert({
        userId,
        ...alertData,
      });
      alerts.push(alert);
    }

    return alerts;
  }
}
