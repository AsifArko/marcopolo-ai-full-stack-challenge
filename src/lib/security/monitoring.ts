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
import { VulnerabilityScanner } from "./audit";

// Security event types
export enum SecurityEventType {
  LOGIN_SUCCESS = "login_success",
  LOGIN_FAILURE = "login_failure",
  LOGOUT = "logout",
  PASSWORD_CHANGE = "password_change",
  ACCOUNT_LOCKED = "account_locked",
  SUSPICIOUS_ACTIVITY = "suspicious_activity",
  RATE_LIMIT_EXCEEDED = "rate_limit_exceeded",
  UNAUTHORIZED_ACCESS = "unauthorized_access",
  DATA_BREACH = "data_breach",
  VULNERABILITY_DETECTED = "vulnerability_detected",
  SECURITY_HEADER_VIOLATION = "security_header_violation",
  CORS_VIOLATION = "cors_violation",
  FILE_UPLOAD_ATTEMPT = "file_upload_attempt",
  API_KEY_USAGE = "api_key_usage",
  ADMIN_ACTION = "admin_action",
}

// Security event severity levels
export enum SecuritySeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

// Security event interface
export interface SecurityEvent {
  id: string;
  type: SecurityEventType;
  severity: SecuritySeverity;
  timestamp: Date;
  userId?: string;
  ipAddress: string;
  userAgent: string;
  requestId: string;
  description: string;
  metadata: Record<string, any>;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
}

// Security monitoring service
export class SecurityMonitoringService {
  private events: SecurityEvent[] = [];
  public vulnerabilityScanner: VulnerabilityScanner;

  constructor() {
    this.vulnerabilityScanner = new VulnerabilityScanner();
  }

  // Log security event
  logEvent(
    event: Omit<SecurityEvent, "id" | "timestamp" | "resolved">
  ): SecurityEvent {
    const securityEvent: SecurityEvent = {
      ...event,
      id: this.generateEventId(),
      timestamp: new Date(),
      resolved: false,
    };

    this.events.push(securityEvent);

    // Log to console (in production, send to monitoring service)
    console.log("Security Event:", {
      id: securityEvent.id,
      type: securityEvent.type,
      severity: securityEvent.severity,
      timestamp: securityEvent.timestamp,
      userId: securityEvent.userId,
      ipAddress: securityEvent.ipAddress,
      description: securityEvent.description,
      metadata: securityEvent.metadata,
    });

    // Send alerts for critical events
    if (securityEvent.severity === SecuritySeverity.CRITICAL) {
      this.sendCriticalAlert(securityEvent);
    }

    return securityEvent;
  }

  // Generate unique event ID
  private generateEventId(): string {
    return `sec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Send critical security alert
  private async sendCriticalAlert(event: SecurityEvent): Promise<void> {
    // In production, integrate with alerting service (Slack, PagerDuty, etc.)
    console.error("CRITICAL SECURITY ALERT:", {
      eventId: event.id,
      type: event.type,
      description: event.description,
      timestamp: event.timestamp,
      userId: event.userId,
      ipAddress: event.ipAddress,
    });

    // Example: Send to Slack webhook
    // await fetch(process.env.SLACK_WEBHOOK_URL, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     text: `🚨 CRITICAL SECURITY ALERT: ${event.description}`,
    //     attachments: [{
    //       color: 'danger',
    //       fields: [
    //         { title: 'Event ID', value: event.id, short: true },
    //         { title: 'Type', value: event.type, short: true },
    //         { title: 'IP Address', value: event.ipAddress, short: true },
    //         { title: 'Timestamp', value: event.timestamp.toISOString(), short: true },
    //       ],
    //     }],
    //   }),
    // });
  }

  // Get security events
  getEvents(filters?: {
    type?: SecurityEventType;
    severity?: SecuritySeverity;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    resolved?: boolean;
  }): SecurityEvent[] {
    let filteredEvents = [...this.events];

    if (filters) {
      if (filters.type) {
        filteredEvents = filteredEvents.filter(
          (event) => event.type === filters.type
        );
      }
      if (filters.severity) {
        filteredEvents = filteredEvents.filter(
          (event) => event.severity === filters.severity
        );
      }
      if (filters.userId) {
        filteredEvents = filteredEvents.filter(
          (event) => event.userId === filters.userId
        );
      }
      if (filters.startDate) {
        filteredEvents = filteredEvents.filter(
          (event) => event.timestamp >= filters.startDate!
        );
      }
      if (filters.endDate) {
        filteredEvents = filteredEvents.filter(
          (event) => event.timestamp <= filters.endDate!
        );
      }
      if (filters.resolved !== undefined) {
        filteredEvents = filteredEvents.filter(
          (event) => event.resolved === filters.resolved
        );
      }
    }

    return filteredEvents.sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  // Resolve security event
  resolveEvent(eventId: string, resolvedBy: string): boolean {
    const event = this.events.find((e) => e.id === eventId);
    if (event) {
      event.resolved = true;
      event.resolvedAt = new Date();
      event.resolvedBy = resolvedBy;
      return true;
    }
    return false;
  }

  // Get security metrics
  getSecurityMetrics(timeframe: "hour" | "day" | "week" | "month" = "day"): {
    totalEvents: number;
    eventsByType: Record<SecurityEventType, number>;
    eventsBySeverity: Record<SecuritySeverity, number>;
    resolvedEvents: number;
    unresolvedEvents: number;
    topIPs: Array<{ ip: string; count: number }>;
    topUsers: Array<{ userId: string; count: number }>;
  } {
    const now = new Date();
    const timeframeMs = {
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
    }[timeframe];

    const startTime = new Date(now.getTime() - timeframeMs);
    const recentEvents = this.events.filter(
      (event) => event.timestamp >= startTime
    );

    const eventsByType: Record<SecurityEventType, number> = {} as any;
    const eventsBySeverity: Record<SecuritySeverity, number> = {} as any;
    const ipCounts: Record<string, number> = {};
    const userCounts: Record<string, number> = {};

    recentEvents.forEach((event) => {
      eventsByType[event.type] = (eventsByType[event.type] || 0) + 1;
      eventsBySeverity[event.severity] =
        (eventsBySeverity[event.severity] || 0) + 1;
      ipCounts[event.ipAddress] = (ipCounts[event.ipAddress] || 0) + 1;
      if (event.userId) {
        userCounts[event.userId] = (userCounts[event.userId] || 0) + 1;
      }
    });

    const topIPs = Object.entries(ipCounts)
      .map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const topUsers = Object.entries(userCounts)
      .map(([userId, count]) => ({ userId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalEvents: recentEvents.length,
      eventsByType,
      eventsBySeverity,
      resolvedEvents: recentEvents.filter((e) => e.resolved).length,
      unresolvedEvents: recentEvents.filter((e) => !e.resolved).length,
      topIPs,
      topUsers,
    };
  }
}

// Security middleware
export function securityMiddleware(
  monitoringService: SecurityMonitoringService
) {
  return async (
    request: NextRequest,
    handler: (request: NextRequest) => Promise<NextResponse>
  ) => {
    const startTime = Date.now();
    const requestId = generateRequestId();
    const ipAddress = getClientIP(request);
    const userAgent = request.headers.get("user-agent") || "unknown";

    try {
      // Scan for vulnerabilities
      const vulnerabilityScan =
        await monitoringService.vulnerabilityScanner.scanForVulnerabilities(
          request
        );

      if (vulnerabilityScan.vulnerabilities.length > 0) {
        monitoringService.logEvent({
          type: SecurityEventType.VULNERABILITY_DETECTED,
          severity:
            vulnerabilityScan.riskLevel === "critical"
              ? SecuritySeverity.CRITICAL
              : vulnerabilityScan.riskLevel === "high"
              ? SecuritySeverity.HIGH
              : vulnerabilityScan.riskLevel === "medium"
              ? SecuritySeverity.MEDIUM
              : SecuritySeverity.LOW,
          ipAddress,
          userAgent,
          requestId,
          description: `Vulnerability detected: ${vulnerabilityScan.vulnerabilities.join(
            ", "
          )}`,
          metadata: {
            vulnerabilities: vulnerabilityScan.vulnerabilities,
            riskLevel: vulnerabilityScan.riskLevel,
            path: request.nextUrl.pathname,
            method: request.method,
          },
        });

        // Block request if critical vulnerability detected
        if (vulnerabilityScan.riskLevel === "critical") {
          return NextResponse.json(
            { error: "Request blocked due to security concerns" },
            { status: 403 }
          );
        }
      }

      // Execute handler
      const response = await handler(request);

      // Log successful request
      const duration = Date.now() - startTime;
      monitoringService.logEvent({
        type: SecurityEventType.API_KEY_USAGE,
        severity: SecuritySeverity.LOW,
        ipAddress,
        userAgent,
        requestId,
        description: `API request completed successfully`,
        metadata: {
          path: request.nextUrl.pathname,
          method: request.method,
          statusCode: response.status,
          duration,
        },
      });

      return response;
    } catch (error) {
      // Log error
      monitoringService.logEvent({
        type: SecurityEventType.SUSPICIOUS_ACTIVITY,
        severity: SecuritySeverity.MEDIUM,
        ipAddress,
        userAgent,
        requestId,
        description: `Request failed with error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
        metadata: {
          path: request.nextUrl.pathname,
          method: request.method,
          error: error instanceof Error ? error.stack : String(error),
        },
      });

      throw error;
    }
  };
}

// Helper functions
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIP = request.headers.get("x-real-ip");
  const cfConnectingIP = request.headers.get("cf-connecting-ip");

  return (
    cfConnectingIP ||
    realIP ||
    (forwarded ? forwarded.split(",")[0].trim() : "unknown")
  );
}

// Security logging utilities
export const securityLoggingUtils = {
  SecurityMonitoringService,
  securityMiddleware,
  SecurityEventType,
  SecuritySeverity,
};

// Export security monitoring utilities
export const securityMonitoringUtils = {
  SecurityMonitoringService,
  securityMiddleware,
  SecurityEventType,
  SecuritySeverity,
};
