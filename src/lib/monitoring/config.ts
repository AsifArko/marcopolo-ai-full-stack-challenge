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


// Production Monitoring Configuration
// This file contains monitoring and alerting configurations for production deployment

export interface MonitoringConfig {
  // Application Performance Monitoring
  apm: {
    enabled: boolean;
    serviceName: string;
    environment: string;
    sampleRate: number;
    tracesSampleRate: number;
  };

  // Error Tracking
  errorTracking: {
    enabled: boolean;
    dsn: string;
    environment: string;
    release: string;
    tracesSampleRate: number;
  };

  // Uptime Monitoring
  uptime: {
    enabled: boolean;
    endpoints: string[];
    checkInterval: number;
    timeout: number;
  };

  // Performance Monitoring
  performance: {
    enabled: boolean;
    thresholds: {
      responseTime: number;
      memoryUsage: number;
      cpuUsage: number;
      errorRate: number;
    };
  };

  // Alerting Configuration
  alerts: {
    email: {
      enabled: boolean;
      recipients: string[];
    };
    slack: {
      enabled: boolean;
      webhookUrl: string;
      channels: string[];
    };
    pagerduty: {
      enabled: boolean;
      apiKey: string;
      serviceId: string;
    };
  };

  // Logging Configuration
  logging: {
    level: string;
    format: string;
    destinations: string[];
  };
}

export const productionMonitoringConfig: MonitoringConfig = {
  apm: {
    enabled: process.env.PERFORMANCE_MONITORING_ENABLED === "true",
    serviceName: "marcopolo-challenge",
    environment: "production",
    sampleRate: 1.0,
    tracesSampleRate: 0.1,
  },

  errorTracking: {
    enabled: !!process.env.SENTRY_DSN,
    dsn: process.env.SENTRY_DSN || "",
    environment: "production",
    release: process.env.VERCEL_GIT_COMMIT_SHA || "unknown",
    tracesSampleRate: 0.1,
  },

  uptime: {
    enabled: true,
    endpoints: [
      "/api/health",
      "/api/auth/login",
      "/api/campaigns",
      "/api/analytics",
    ],
    checkInterval: 60000, // 1 minute
    timeout: 10000, // 10 seconds
  },

  performance: {
    enabled: true,
    thresholds: {
      responseTime: parseInt(process.env.PERFORMANCE_ALERT_THRESHOLD || "2000"),
      memoryUsage: 80, // 80%
      cpuUsage: 80, // 80%
      errorRate: 5, // 5%
    },
  },

  alerts: {
    email: {
      enabled: !!process.env.SECURITY_ALERT_EMAIL,
      recipients: process.env.SECURITY_ALERT_EMAIL?.split(",") || [],
    },
    slack: {
      enabled: !!process.env.SLACK_WEBHOOK_URL,
      webhookUrl: process.env.SLACK_WEBHOOK_URL || "",
      channels: ["#alerts", "#production"],
    },
    pagerduty: {
      enabled: !!process.env.PAGERDUTY_API_KEY,
      apiKey: process.env.PAGERDUTY_API_KEY || "",
      serviceId: process.env.PAGERDUTY_SERVICE_ID || "",
    },
  },

  logging: {
    level: process.env.LOG_LEVEL || "info",
    format: "json",
    destinations: ["console", "file", "remote"],
  },
};

// Health Check Endpoint Configuration
export const healthCheckConfig = {
  endpoints: [
    {
      path: "/api/health",
      method: "GET",
      checks: ["database", "redis", "external-apis"],
    },
    {
      path: "/api/health/detailed",
      method: "GET",
      checks: ["database", "redis", "external-apis", "performance", "security"],
    },
  ],
};

// Performance Monitoring Thresholds
export const performanceThresholds = {
  // Response time thresholds (in milliseconds)
  responseTime: {
    warning: 1000,
    critical: 2000,
  },

  // Memory usage thresholds (in percentage)
  memoryUsage: {
    warning: 70,
    critical: 85,
  },

  // CPU usage thresholds (in percentage)
  cpuUsage: {
    warning: 70,
    critical: 85,
  },

  // Error rate thresholds (in percentage)
  errorRate: {
    warning: 2,
    critical: 5,
  },

  // Database connection thresholds
  database: {
    maxConnections: 100,
    warningConnections: 80,
    criticalConnections: 95,
  },

  // Redis connection thresholds
  redis: {
    maxConnections: 50,
    warningConnections: 40,
    criticalConnections: 45,
  },
};

// Alert Severity Levels
export enum AlertSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

// Alert Types
export enum AlertType {
  PERFORMANCE = "performance",
  ERROR = "error",
  SECURITY = "security",
  UPTIME = "uptime",
  CAPACITY = "capacity",
}

// Alert Configuration
export interface AlertConfig {
  type: AlertType;
  severity: AlertSeverity;
  threshold: number;
  duration: number; // in milliseconds
  enabled: boolean;
  channels: string[];
}

export const alertConfigs: AlertConfig[] = [
  {
    type: AlertType.PERFORMANCE,
    severity: AlertSeverity.HIGH,
    threshold: performanceThresholds.responseTime.critical,
    duration: 300000, // 5 minutes
    enabled: true,
    channels: ["email", "slack"],
  },
  {
    type: AlertType.ERROR,
    severity: AlertSeverity.CRITICAL,
    threshold: performanceThresholds.errorRate.critical,
    duration: 60000, // 1 minute
    enabled: true,
    channels: ["email", "slack", "pagerduty"],
  },
  {
    type: AlertType.SECURITY,
    severity: AlertSeverity.CRITICAL,
    threshold: 1, // Any security event
    duration: 0, // Immediate
    enabled: true,
    channels: ["email", "slack", "pagerduty"],
  },
  {
    type: AlertType.UPTIME,
    severity: AlertSeverity.CRITICAL,
    threshold: 0, // Any downtime
    duration: 0, // Immediate
    enabled: true,
    channels: ["email", "slack", "pagerduty"],
  },
  {
    type: AlertType.CAPACITY,
    severity: AlertSeverity.MEDIUM,
    threshold: performanceThresholds.memoryUsage.warning,
    duration: 600000, // 10 minutes
    enabled: true,
    channels: ["slack"],
  },
];

// Monitoring Dashboard Configuration
export const dashboardConfig = {
  widgets: [
    {
      id: "response-time",
      title: "Response Time",
      type: "line-chart",
      metric: "response_time",
      timeRange: "1h",
    },
    {
      id: "error-rate",
      title: "Error Rate",
      type: "line-chart",
      metric: "error_rate",
      timeRange: "1h",
    },
    {
      id: "memory-usage",
      title: "Memory Usage",
      type: "gauge",
      metric: "memory_usage",
      timeRange: "5m",
    },
    {
      id: "cpu-usage",
      title: "CPU Usage",
      type: "gauge",
      metric: "cpu_usage",
      timeRange: "5m",
    },
    {
      id: "active-users",
      title: "Active Users",
      type: "counter",
      metric: "active_users",
      timeRange: "5m",
    },
    {
      id: "database-connections",
      title: "Database Connections",
      type: "gauge",
      metric: "database_connections",
      timeRange: "5m",
    },
  ],
};

export default productionMonitoringConfig;
