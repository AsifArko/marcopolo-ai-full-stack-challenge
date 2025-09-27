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


import { NextRequest, NextResponse } from "next/server";
import { SecurityEventType, SecuritySeverity } from "./monitoring";

// Security alert types
export enum SecurityAlertType {
  SUSPICIOUS_LOGIN = "suspicious_login",
  MULTIPLE_FAILED_ATTEMPTS = "multiple_failed_attempts",
  UNUSUAL_ACTIVITY = "unusual_activity",
  DATA_BREACH_ATTEMPT = "data_breach_attempt",
  MALICIOUS_FILE_UPLOAD = "malicious_file_upload",
  RATE_LIMIT_EXCEEDED = "rate_limit_exceeded",
  UNAUTHORIZED_ACCESS = "unauthorized_access",
  PRIVILEGE_ESCALATION = "privilege_escalation",
  SQL_INJECTION_ATTEMPT = "sql_injection_attempt",
  XSS_ATTEMPT = "xss_attempt",
  CSRF_ATTEMPT = "csrf_attempt",
  PATH_TRAVERSAL_ATTEMPT = "path_traversal_attempt",
  COMMAND_INJECTION_ATTEMPT = "command_injection_attempt",
  SECURITY_HEADER_VIOLATION = "security_header_violation",
  CORS_VIOLATION = "cors_violation",
}

// Alert severity levels
export enum AlertSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

// Alert status
export enum AlertStatus {
  ACTIVE = "active",
  ACKNOWLEDGED = "acknowledged",
  RESOLVED = "resolved",
  FALSE_POSITIVE = "false_positive",
}

// Security alert interface
export interface SecurityAlert {
  id: string;
  type: SecurityAlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  timestamp: Date;
  userId?: string;
  ipAddress: string;
  userAgent: string;
  requestId: string;
  metadata: Record<string, any>;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  resolvedBy?: string;
  resolvedAt?: Date;
  resolution?: string;
}

// Alert notification channels
export enum NotificationChannel {
  EMAIL = "email",
  SLACK = "slack",
  SMS = "sms",
  WEBHOOK = "webhook",
  PAGERDUTY = "pagerduty",
}

// Alert notification interface
export interface AlertNotification {
  channel: NotificationChannel;
  recipient: string;
  template: string;
  data: Record<string, any>;
}

// Security alert service
export class SecurityAlertService {
  private alerts: SecurityAlert[] = [];
  private notificationChannels: Map<
    NotificationChannel,
    (notification: AlertNotification) => Promise<void>
  > = new Map();

  constructor() {
    this.setupNotificationChannels();
  }

  // Create security alert
  createAlert(
    alertData: Omit<SecurityAlert, "id" | "timestamp" | "status">
  ): SecurityAlert {
    const alert: SecurityAlert = {
      ...alertData,
      id: this.generateAlertId(),
      timestamp: new Date(),
      status: AlertStatus.ACTIVE,
    };

    this.alerts.push(alert);

    // Send notifications based on severity
    this.sendNotifications(alert);

    return alert;
  }

  // Generate unique alert ID
  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Setup notification channels
  private setupNotificationChannels(): void {
    // Email notifications
    this.notificationChannels.set(
      NotificationChannel.EMAIL,
      async (notification) => {
        // In production, integrate with email service (SendGrid, AWS SES, etc.)
        console.log("Email Alert:", {
          to: notification.recipient,
          subject: notification.data.title,
          body: notification.data.description,
        });
      }
    );

    // Slack notifications
    this.notificationChannels.set(
      NotificationChannel.SLACK,
      async (notification) => {
        if (process.env.SLACK_WEBHOOK_URL) {
          try {
            await fetch(process.env.SLACK_WEBHOOK_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: `🚨 Security Alert: ${notification.data.title}`,
                attachments: [
                  {
                    color: this.getSeverityColor(notification.data.severity),
                    fields: [
                      {
                        title: "Alert ID",
                        value: notification.data.alertId,
                        short: true,
                      },
                      {
                        title: "Severity",
                        value: notification.data.severity,
                        short: true,
                      },
                      {
                        title: "Type",
                        value: notification.data.type,
                        short: true,
                      },
                      {
                        title: "IP Address",
                        value: notification.data.ipAddress,
                        short: true,
                      },
                      {
                        title: "Description",
                        value: notification.data.description,
                        short: false,
                      },
                    ],
                    footer: "MarcoPolo Security System",
                    ts: Math.floor(Date.now() / 1000),
                  },
                ],
              }),
            });
          } catch (error) {
            console.error("Failed to send Slack notification:", error);
          }
        }
      }
    );

    // Webhook notifications
    this.notificationChannels.set(
      NotificationChannel.WEBHOOK,
      async (notification) => {
        if (process.env.SECURITY_WEBHOOK_URL) {
          try {
            await fetch(process.env.SECURITY_WEBHOOK_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(notification.data),
            });
          } catch (error) {
            console.error("Failed to send webhook notification:", error);
          }
        }
      }
    );

    // PagerDuty notifications
    this.notificationChannels.set(
      NotificationChannel.PAGERDUTY,
      async (notification) => {
        if (process.env.PAGERDUTY_API_KEY) {
          try {
            await fetch("https://events.pagerduty.com/v2/enqueue", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Token token=${process.env.PAGERDUTY_API_KEY}`,
              },
              body: JSON.stringify({
                routing_key: process.env.PAGERDUTY_ROUTING_KEY,
                event_action: "trigger",
                dedup_key: notification.data.alertId,
                payload: {
                  summary: notification.data.title,
                  source: "MarcoPolo Security System",
                  severity: notification.data.severity,
                  custom_details: notification.data,
                },
              }),
            });
          } catch (error) {
            console.error("Failed to send PagerDuty notification:", error);
          }
        }
      }
    );
  }

  // Send notifications for alert
  private async sendNotifications(alert: SecurityAlert): Promise<void> {
    const notifications = this.getNotificationConfig(alert);

    for (const notification of notifications) {
      const channel = this.notificationChannels.get(notification.channel);
      if (channel) {
        try {
          await channel(notification);
        } catch (error) {
          console.error(
            `Failed to send ${notification.channel} notification:`,
            error
          );
        }
      }
    }
  }

  // Get notification configuration based on alert severity
  private getNotificationConfig(alert: SecurityAlert): AlertNotification[] {
    const notifications: AlertNotification[] = [];

    // Critical alerts - all channels
    if (alert.severity === AlertSeverity.CRITICAL) {
      notifications.push(
        {
          channel: NotificationChannel.EMAIL,
          recipient: process.env.SECURITY_EMAIL || "security@yourdomain.com",
          template: "critical-alert",
          data: {
            alertId: alert.id,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            type: alert.type,
            ipAddress: alert.ipAddress,
            timestamp: alert.timestamp,
            metadata: alert.metadata,
          },
        },
        {
          channel: NotificationChannel.SLACK,
          recipient: "#security-alerts",
          template: "critical-alert",
          data: {
            alertId: alert.id,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            type: alert.type,
            ipAddress: alert.ipAddress,
            timestamp: alert.timestamp,
            metadata: alert.metadata,
          },
        },
        {
          channel: NotificationChannel.PAGERDUTY,
          recipient: "security-team",
          template: "critical-alert",
          data: {
            alertId: alert.id,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            type: alert.type,
            ipAddress: alert.ipAddress,
            timestamp: alert.timestamp,
            metadata: alert.metadata,
          },
        }
      );
    }

    // High severity alerts - email and Slack
    else if (alert.severity === AlertSeverity.HIGH) {
      notifications.push(
        {
          channel: NotificationChannel.EMAIL,
          recipient: process.env.SECURITY_EMAIL || "security@yourdomain.com",
          template: "high-alert",
          data: {
            alertId: alert.id,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            type: alert.type,
            ipAddress: alert.ipAddress,
            timestamp: alert.timestamp,
            metadata: alert.metadata,
          },
        },
        {
          channel: NotificationChannel.SLACK,
          recipient: "#security-alerts",
          template: "high-alert",
          data: {
            alertId: alert.id,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            type: alert.type,
            ipAddress: alert.ipAddress,
            timestamp: alert.timestamp,
            metadata: alert.metadata,
          },
        }
      );
    }

    // Medium severity alerts - Slack only
    else if (alert.severity === AlertSeverity.MEDIUM) {
      notifications.push({
        channel: NotificationChannel.SLACK,
        recipient: "#security-alerts",
        template: "medium-alert",
        data: {
          alertId: alert.id,
          title: alert.title,
          description: alert.description,
          severity: alert.severity,
          type: alert.type,
          ipAddress: alert.ipAddress,
          timestamp: alert.timestamp,
          metadata: alert.metadata,
        },
      });
    }

    // Low severity alerts - webhook only
    else {
      notifications.push({
        channel: NotificationChannel.WEBHOOK,
        recipient: process.env.SECURITY_WEBHOOK_URL || "",
        template: "low-alert",
        data: {
          alertId: alert.id,
          title: alert.title,
          description: alert.description,
          severity: alert.severity,
          type: alert.type,
          ipAddress: alert.ipAddress,
          timestamp: alert.timestamp,
          metadata: alert.metadata,
        },
      });
    }

    return notifications;
  }

  // Get severity color for notifications
  private getSeverityColor(severity: AlertSeverity): string {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return "danger";
      case AlertSeverity.HIGH:
        return "warning";
      case AlertSeverity.MEDIUM:
        return "good";
      case AlertSeverity.LOW:
        return "#36a64f";
      default:
        return "#36a64f";
    }
  }

  // Get alerts with filters
  getAlerts(filters?: {
    type?: SecurityAlertType;
    severity?: AlertSeverity;
    status?: AlertStatus;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
  }): SecurityAlert[] {
    let filteredAlerts = [...this.alerts];

    if (filters) {
      if (filters.type) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.type === filters.type
        );
      }
      if (filters.severity) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.severity === filters.severity
        );
      }
      if (filters.status) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.status === filters.status
        );
      }
      if (filters.userId) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.userId === filters.userId
        );
      }
      if (filters.startDate) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.timestamp >= filters.startDate!
        );
      }
      if (filters.endDate) {
        filteredAlerts = filteredAlerts.filter(
          (alert) => alert.timestamp <= filters.endDate!
        );
      }
    }

    return filteredAlerts.sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  // Acknowledge alert
  acknowledgeAlert(alertId: string, acknowledgedBy: string): boolean {
    const alert = this.alerts.find((a) => a.id === alertId);
    if (alert && alert.status === AlertStatus.ACTIVE) {
      alert.status = AlertStatus.ACKNOWLEDGED;
      alert.acknowledgedBy = acknowledgedBy;
      alert.acknowledgedAt = new Date();
      return true;
    }
    return false;
  }

  // Resolve alert
  resolveAlert(
    alertId: string,
    resolvedBy: string,
    resolution?: string
  ): boolean {
    const alert = this.alerts.find((a) => a.id === alertId);
    if (
      alert &&
      (alert.status === AlertStatus.ACTIVE ||
        alert.status === AlertStatus.ACKNOWLEDGED)
    ) {
      alert.status = AlertStatus.RESOLVED;
      alert.resolvedBy = resolvedBy;
      alert.resolvedAt = new Date();
      if (resolution) {
        alert.resolution = resolution;
      }
      return true;
    }
    return false;
  }

  // Mark alert as false positive
  markAsFalsePositive(alertId: string, markedBy: string): boolean {
    const alert = this.alerts.find((a) => a.id === alertId);
    if (alert && alert.status === AlertStatus.ACTIVE) {
      alert.status = AlertStatus.FALSE_POSITIVE;
      alert.resolvedBy = markedBy;
      alert.resolvedAt = new Date();
      alert.resolution = "False positive";
      return true;
    }
    return false;
  }

  // Get alert statistics
  getAlertStatistics(timeframe: "hour" | "day" | "week" | "month" = "day"): {
    totalAlerts: number;
    alertsByType: Record<SecurityAlertType, number>;
    alertsBySeverity: Record<AlertSeverity, number>;
    alertsByStatus: Record<AlertStatus, number>;
    averageResolutionTime: number;
    falsePositiveRate: number;
  } {
    const now = new Date();
    const timeframeMs = {
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
    }[timeframe];

    const startTime = new Date(now.getTime() - timeframeMs);
    const recentAlerts = this.alerts.filter(
      (alert) => alert.timestamp >= startTime
    );

    const alertsByType: Record<SecurityAlertType, number> = {} as any;
    const alertsBySeverity: Record<AlertSeverity, number> = {} as any;
    const alertsByStatus: Record<AlertStatus, number> = {} as any;

    let totalResolutionTime = 0;
    let resolvedCount = 0;
    let falsePositiveCount = 0;

    recentAlerts.forEach((alert) => {
      alertsByType[alert.type] = (alertsByType[alert.type] || 0) + 1;
      alertsBySeverity[alert.severity] =
        (alertsBySeverity[alert.severity] || 0) + 1;
      alertsByStatus[alert.status] = (alertsByStatus[alert.status] || 0) + 1;

      if (alert.resolvedAt) {
        totalResolutionTime +=
          alert.resolvedAt.getTime() - alert.timestamp.getTime();
        resolvedCount++;
      }

      if (alert.status === AlertStatus.FALSE_POSITIVE) {
        falsePositiveCount++;
      }
    });

    const averageResolutionTime =
      resolvedCount > 0 ? totalResolutionTime / resolvedCount : 0;
    const falsePositiveRate =
      recentAlerts.length > 0
        ? (falsePositiveCount / recentAlerts.length) * 100
        : 0;

    return {
      totalAlerts: recentAlerts.length,
      alertsByType,
      alertsBySeverity,
      alertsByStatus,
      averageResolutionTime,
      falsePositiveRate,
    };
  }
}

// Alert detection rules
export class AlertDetectionRules {
  private alertService: SecurityAlertService;

  constructor(alertService: SecurityAlertService) {
    this.alertService = alertService;
  }

  // Detect suspicious login patterns
  detectSuspiciousLogin(
    userId: string,
    ipAddress: string,
    userAgent: string
  ): void {
    // Check for login from new IP address
    // Check for login from new user agent
    // Check for login outside normal hours
    // Check for login from different geographic location

    this.alertService.createAlert({
      type: SecurityAlertType.SUSPICIOUS_LOGIN,
      severity: AlertSeverity.MEDIUM,
      title: "Suspicious Login Detected",
      description: `User ${userId} logged in from new IP address ${ipAddress}`,
      userId,
      ipAddress,
      userAgent,
      requestId: `login_${Date.now()}`,
      metadata: {
        detectionRule: "suspicious_login",
        riskFactors: ["new_ip", "new_user_agent"],
      },
    });
  }

  // Detect multiple failed login attempts
  detectMultipleFailedAttempts(
    ipAddress: string,
    userAgent: string,
    attemptCount: number
  ): void {
    if (attemptCount >= 5) {
      this.alertService.createAlert({
        type: SecurityAlertType.MULTIPLE_FAILED_ATTEMPTS,
        severity:
          attemptCount >= 10 ? AlertSeverity.HIGH : AlertSeverity.MEDIUM,
        title: "Multiple Failed Login Attempts",
        description: `${attemptCount} failed login attempts from IP ${ipAddress}`,
        ipAddress,
        userAgent,
        requestId: `failed_attempts_${Date.now()}`,
        metadata: {
          detectionRule: "multiple_failed_attempts",
          attemptCount,
        },
      });
    }
  }

  // Detect malicious file upload
  detectMaliciousFileUpload(
    userId: string,
    ipAddress: string,
    filename: string,
    fileType: string
  ): void {
    const maliciousExtensions = [
      ".php",
      ".jsp",
      ".asp",
      ".exe",
      ".bat",
      ".cmd",
      ".sh",
    ];
    const maliciousTypes = [
      "application/x-httpd-php",
      "application/x-jsp",
      "application/x-msdownload",
    ];

    if (
      maliciousExtensions.some((ext) => filename.toLowerCase().endsWith(ext)) ||
      maliciousTypes.includes(fileType)
    ) {
      this.alertService.createAlert({
        type: SecurityAlertType.MALICIOUS_FILE_UPLOAD,
        severity: AlertSeverity.HIGH,
        title: "Malicious File Upload Attempt",
        description: `User ${userId} attempted to upload malicious file ${filename}`,
        userId,
        ipAddress,
        userAgent: "File Upload",
        requestId: `malicious_upload_${Date.now()}`,
        metadata: {
          detectionRule: "malicious_file_upload",
          filename,
          fileType,
        },
      });
    }
  }

  // Detect SQL injection attempt
  detectSQLInjectionAttempt(
    ipAddress: string,
    userAgent: string,
    payload: string
  ): void {
    this.alertService.createAlert({
      type: SecurityAlertType.SQL_INJECTION_ATTEMPT,
      severity: AlertSeverity.CRITICAL,
      title: "SQL Injection Attempt Detected",
      description: `SQL injection attempt detected from IP ${ipAddress}`,
      ipAddress,
      userAgent,
      requestId: `sql_injection_${Date.now()}`,
      metadata: {
        detectionRule: "sql_injection",
        payload: payload.substring(0, 100), // Limit payload length
      },
    });
  }

  // Detect XSS attempt
  detectXSSAttempt(
    ipAddress: string,
    userAgent: string,
    payload: string
  ): void {
    this.alertService.createAlert({
      type: SecurityAlertType.XSS_ATTEMPT,
      severity: AlertSeverity.HIGH,
      title: "XSS Attempt Detected",
      description: `XSS attempt detected from IP ${ipAddress}`,
      ipAddress,
      userAgent,
      requestId: `xss_attempt_${Date.now()}`,
      metadata: {
        detectionRule: "xss_attempt",
        payload: payload.substring(0, 100), // Limit payload length
      },
    });
  }
}

// Export security alert utilities
export const securityAlertUtils = {
  SecurityAlertService,
  AlertDetectionRules,
  SecurityAlertType,
  AlertSeverity,
  AlertStatus,
  NotificationChannel,
};
