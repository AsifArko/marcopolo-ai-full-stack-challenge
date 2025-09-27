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


// Performance Monitoring System

import { useEffect, useRef, useState, useCallback } from "react";

// Performance metrics types
export interface PerformanceMetrics {
  // Core Web Vitals
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  fcp?: number; // First Contentful Paint
  ttfb?: number; // Time to First Byte

  // Custom metrics
  pageLoadTime?: number;
  domContentLoaded?: number;
  resourceLoadTime?: number;
  apiResponseTime?: number;

  // Memory metrics
  memoryUsage?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };

  // Network metrics
  networkInfo?: {
    effectiveType: string;
    downlink: number;
    rtt: number;
  };

  // User interaction metrics
  userInteractions?: {
    clickCount: number;
    scrollCount: number;
    keyPressCount: number;
  };

  timestamp: number;
  url: string;
  userAgent: string;
}

// Performance monitoring class
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics[] = [];
  private observers: PerformanceObserver[] = [];
  private isMonitoring = false;

  private constructor() {
    this.initializeMonitoring();
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  private initializeMonitoring() {
    if (typeof window === "undefined") return;

    // Monitor Core Web Vitals
    this.observeLCP();
    this.observeFID();
    this.observeCLS();
    this.observeFCP();
    this.observeTTFB();

    // Monitor custom metrics
    this.observePageLoad();
    this.observeResourceTiming();
    this.observeMemoryUsage();
    this.observeNetworkInfo();
    this.observeUserInteractions();

    this.isMonitoring = true;
  }

  private observeLCP() {
    if (!("PerformanceObserver" in window)) return;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as any;

      this.recordMetric({
        lcp: lastEntry.startTime,
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      });
    });

    observer.observe({ entryTypes: ["largest-contentful-paint"] });
    this.observers.push(observer);
  }

  private observeFID() {
    if (!("PerformanceObserver" in window)) return;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        this.recordMetric({
          fid: entry.processingStart - entry.startTime,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        });
      });
    });

    observer.observe({ entryTypes: ["first-input"] });
    this.observers.push(observer);
  }

  private observeCLS() {
    if (!("PerformanceObserver" in window)) return;

    let clsValue = 0;
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      });

      this.recordMetric({
        cls: clsValue,
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      });
    });

    observer.observe({ entryTypes: ["layout-shift"] });
    this.observers.push(observer);
  }

  private observeFCP() {
    if (!("PerformanceObserver" in window)) return;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        this.recordMetric({
          fcp: entry.startTime,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        });
      });
    });

    observer.observe({ entryTypes: ["paint"] });
    this.observers.push(observer);
  }

  private observeTTFB() {
    if (!("PerformanceObserver" in window)) return;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        this.recordMetric({
          ttfb: entry.responseStart - entry.requestStart,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        });
      });
    });

    observer.observe({ entryTypes: ["navigation"] });
    this.observers.push(observer);
  }

  private observePageLoad() {
    if (typeof window === "undefined") return;

    window.addEventListener("load", () => {
      const navigation = performance.getEntriesByType("navigation")[0] as any;

      this.recordMetric({
        pageLoadTime: navigation.loadEventEnd - navigation.loadEventStart,
        domContentLoaded:
          navigation.domContentLoadedEventEnd -
          navigation.domContentLoadedEventStart,
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      });
    });
  }

  private observeResourceTiming() {
    if (!("PerformanceObserver" in window)) return;

    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        if (
          entry.initiatorType === "fetch" ||
          entry.initiatorType === "xmlhttprequest"
        ) {
          this.recordMetric({
            resourceLoadTime: entry.responseEnd - entry.requestStart,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
          });
        }
      });
    });

    observer.observe({ entryTypes: ["resource"] });
    this.observers.push(observer);
  }

  private observeMemoryUsage() {
    if (!("memory" in performance)) return;

    const checkMemory = () => {
      const memory = (performance as any).memory;
      this.recordMetric({
        memoryUsage: {
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit,
        },
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      });
    };

    // Check memory usage every 30 seconds
    setInterval(checkMemory, 30000);
    checkMemory(); // Initial check
  }

  private observeNetworkInfo() {
    if (!("connection" in navigator)) return;

    const connection = (navigator as any).connection;
    if (connection) {
      this.recordMetric({
        networkInfo: {
          effectiveType: connection.effectiveType,
          downlink: connection.downlink,
          rtt: connection.rtt,
        },
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      });
    }
  }

  private observeUserInteractions() {
    if (typeof window === "undefined") return;

    let clickCount = 0;
    let scrollCount = 0;
    let keyPressCount = 0;

    window.addEventListener("click", () => {
      clickCount++;
      this.updateUserInteractions({ clickCount, scrollCount, keyPressCount });
    });

    window.addEventListener("scroll", () => {
      scrollCount++;
      this.updateUserInteractions({ clickCount, scrollCount, keyPressCount });
    });

    window.addEventListener("keydown", () => {
      keyPressCount++;
      this.updateUserInteractions({ clickCount, scrollCount, keyPressCount });
    });
  }

  private updateUserInteractions(interactions: any) {
    this.recordMetric({
      userInteractions: interactions,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    });
  }

  private recordMetric(metric: Partial<PerformanceMetrics>) {
    const fullMetric: PerformanceMetrics = {
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      ...metric,
    } as PerformanceMetrics;

    this.metrics.push(fullMetric);

    // Keep only last 100 metrics to prevent memory leaks
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }

    // Send to analytics service
    this.sendToAnalytics(fullMetric);
  }

  private async sendToAnalytics(metric: PerformanceMetrics) {
    try {
      await fetch("/api/analytics/performance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metric),
      });
    } catch (error) {
      console.error("Failed to send performance metrics:", error);
    }
  }

  public getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  public getLatestMetrics(): PerformanceMetrics | null {
    return this.metrics[this.metrics.length - 1] || null;
  }

  public getAverageMetrics(): Partial<PerformanceMetrics> {
    if (this.metrics.length === 0) return {};

    const averages: any = {};
    const numericFields = [
      "lcp",
      "fid",
      "cls",
      "fcp",
      "ttfb",
      "pageLoadTime",
      "domContentLoaded",
      "resourceLoadTime",
    ];

    numericFields.forEach((field) => {
      const values = this.metrics
        .map((m) => (m as any)[field])
        .filter((v) => v !== undefined && v !== null);

      if (values.length > 0) {
        averages[field] = values.reduce((a, b) => a + b, 0) / values.length;
      }
    });

    return averages;
  }

  public stopMonitoring() {
    this.observers.forEach((observer) => observer.disconnect());
    this.observers = [];
    this.isMonitoring = false;
  }

  public isActive(): boolean {
    return this.isMonitoring;
  }
}

// React hook for performance monitoring
export function usePerformanceMonitoring() {
  const [metrics, setMetrics] = useState<PerformanceMetrics[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const monitorRef = useRef<PerformanceMonitor | null>(null);

  useEffect(() => {
    monitorRef.current = PerformanceMonitor.getInstance();
    setIsMonitoring(monitorRef.current.isActive());

    const interval = setInterval(() => {
      if (monitorRef.current) {
        setMetrics(monitorRef.current.getMetrics());
      }
    }, 5000); // Update every 5 seconds

    return () => {
      clearInterval(interval);
    };
  }, []);

  const getLatestMetrics = useCallback(() => {
    return monitorRef.current?.getLatestMetrics() || null;
  }, []);

  const getAverageMetrics = useCallback(() => {
    return monitorRef.current?.getAverageMetrics() || {};
  }, []);

  const stopMonitoring = useCallback(() => {
    monitorRef.current?.stopMonitoring();
    setIsMonitoring(false);
  }, []);

  return {
    metrics,
    isMonitoring,
    getLatestMetrics,
    getAverageMetrics,
    stopMonitoring,
  };
}

// Performance alert system
export class PerformanceAlerts {
  private static thresholds = {
    lcp: 2500, // 2.5 seconds
    fid: 100, // 100ms
    cls: 0.1, // 0.1
    fcp: 1800, // 1.8 seconds
    ttfb: 600, // 600ms
    pageLoadTime: 3000, // 3 seconds
    memoryUsage: 0.8, // 80% of heap limit
  };

  static checkAlerts(metrics: PerformanceMetrics): string[] {
    const alerts: string[] = [];

    if (metrics.lcp && metrics.lcp > this.thresholds.lcp) {
      alerts.push(
        `LCP is ${metrics.lcp.toFixed(0)}ms (threshold: ${
          this.thresholds.lcp
        }ms)`
      );
    }

    if (metrics.fid && metrics.fid > this.thresholds.fid) {
      alerts.push(
        `FID is ${metrics.fid.toFixed(0)}ms (threshold: ${
          this.thresholds.fid
        }ms)`
      );
    }

    if (metrics.cls && metrics.cls > this.thresholds.cls) {
      alerts.push(
        `CLS is ${metrics.cls.toFixed(3)} (threshold: ${this.thresholds.cls})`
      );
    }

    if (metrics.fcp && metrics.fcp > this.thresholds.fcp) {
      alerts.push(
        `FCP is ${metrics.fcp.toFixed(0)}ms (threshold: ${
          this.thresholds.fcp
        }ms)`
      );
    }

    if (metrics.ttfb && metrics.ttfb > this.thresholds.ttfb) {
      alerts.push(
        `TTFB is ${metrics.ttfb.toFixed(0)}ms (threshold: ${
          this.thresholds.ttfb
        }ms)`
      );
    }

    if (
      metrics.pageLoadTime &&
      metrics.pageLoadTime > this.thresholds.pageLoadTime
    ) {
      alerts.push(
        `Page load time is ${metrics.pageLoadTime.toFixed(0)}ms (threshold: ${
          this.thresholds.pageLoadTime
        }ms)`
      );
    }

    if (metrics.memoryUsage) {
      const memoryRatio =
        metrics.memoryUsage.usedJSHeapSize /
        metrics.memoryUsage.jsHeapSizeLimit;
      if (memoryRatio > this.thresholds.memoryUsage) {
        alerts.push(
          `Memory usage is ${(memoryRatio * 100).toFixed(1)}% (threshold: ${
            this.thresholds.memoryUsage * 100
          }%)`
        );
      }
    }

    return alerts;
  }

  static updateThresholds(
    newThresholds: Partial<typeof PerformanceAlerts.thresholds>
  ) {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }
}

// Performance dashboard component
export function PerformanceDashboard() {
  const { metrics, isMonitoring, getLatestMetrics, getAverageMetrics } =
    usePerformanceMonitoring();
  const latestMetrics = getLatestMetrics();
  const averageMetrics = getAverageMetrics();
  const alerts = latestMetrics
    ? PerformanceAlerts.checkAlerts(latestMetrics)
    : [];

  if (!isMonitoring) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-yellow-800">Performance monitoring is not active</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="font-semibold text-gray-700">LCP</h3>
          <p className="text-2xl font-bold text-blue-600">
            {latestMetrics?.lcp ? `${latestMetrics.lcp.toFixed(0)}ms` : "N/A"}
          </p>
          <p className="text-sm text-gray-500">
            Avg:{" "}
            {averageMetrics.lcp ? `${averageMetrics.lcp.toFixed(0)}ms` : "N/A"}
          </p>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="font-semibold text-gray-700">FID</h3>
          <p className="text-2xl font-bold text-green-600">
            {latestMetrics?.fid ? `${latestMetrics.fid.toFixed(0)}ms` : "N/A"}
          </p>
          <p className="text-sm text-gray-500">
            Avg:{" "}
            {averageMetrics.fid ? `${averageMetrics.fid.toFixed(0)}ms` : "N/A"}
          </p>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="font-semibold text-gray-700">CLS</h3>
          <p className="text-2xl font-bold text-purple-600">
            {latestMetrics?.cls ? latestMetrics.cls.toFixed(3) : "N/A"}
          </p>
          <p className="text-sm text-gray-500">
            Avg: {averageMetrics.cls ? averageMetrics.cls.toFixed(3) : "N/A"}
          </p>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="font-semibold text-gray-700">Memory</h3>
          <p className="text-2xl font-bold text-orange-600">
            {latestMetrics?.memoryUsage
              ? `${(
                  (latestMetrics.memoryUsage.usedJSHeapSize /
                    latestMetrics.memoryUsage.jsHeapSizeLimit) *
                  100
                ).toFixed(1)}%`
              : "N/A"}
          </p>
          <p className="text-sm text-gray-500">
            {latestMetrics?.memoryUsage
              ? `${(
                  latestMetrics.memoryUsage.usedJSHeapSize /
                  1024 /
                  1024
                ).toFixed(1)}MB`
              : "N/A"}
          </p>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="font-semibold text-red-800 mb-2">
            Performance Alerts
          </h3>
          <ul className="space-y-1">
            {alerts.map((alert, index) => (
              <li key={index} className="text-red-700 text-sm">
                • {alert}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-700 mb-2">Recent Metrics</h3>
        <div className="text-sm text-gray-600">
          <p>Total metrics collected: {metrics.length}</p>
          <p>
            Last updated:{" "}
            {latestMetrics
              ? new Date(latestMetrics.timestamp).toLocaleTimeString()
              : "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
}
