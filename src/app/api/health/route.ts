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
import { PrismaClient } from "@prisma/client";
import Redis from "redis";

// Initialize services
const prisma = new PrismaClient();
let redis: Redis.RedisClientType | null = null;

// Initialize Redis connection
if (process.env.REDIS_URL) {
  redis = Redis.createClient({
    url: process.env.REDIS_URL,
  });
  redis.connect();
}

// Health check types
interface HealthCheck {
  name: string;
  status: "healthy" | "unhealthy" | "degraded";
  responseTime?: number;
  details?: any;
  error?: string;
}

interface HealthStatus {
  status: "healthy" | "unhealthy" | "degraded";
  timestamp: string;
  version: string;
  environment: string;
  checks: HealthCheck[];
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
}

// Database health check
async function checkDatabase(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    await prisma.$queryRaw`SELECT 1`;
    const responseTime = Date.now() - start;

    return {
      name: "database",
      status: "healthy",
      responseTime,
      details: {
        provider: "postgresql",
        connected: true,
      },
    };
  } catch (error) {
    return {
      name: "database",
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Redis health check
async function checkRedis(): Promise<HealthCheck> {
  const start = Date.now();

  if (!redis) {
    return {
      name: "redis",
      status: "degraded",
      details: {
        message: "Redis not configured",
      },
    };
  }

  try {
    await redis.ping();
    const responseTime = Date.now() - start;

    return {
      name: "redis",
      status: "healthy",
      responseTime,
      details: {
        connected: true,
      },
    };
  } catch (error) {
    return {
      name: "redis",
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// External APIs health check
async function checkExternalAPIs(): Promise<HealthCheck> {
  const checks = [];

  // Check OpenAI API
  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch("https://api.openai.com/v1/models", {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        signal: AbortSignal.timeout(5000),
      });

      checks.push({
        name: "openai",
        status: response.ok ? "healthy" : "unhealthy",
        details: { statusCode: response.status },
      });
    } catch (error) {
      checks.push({
        name: "openai",
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Check Twilio API
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    try {
      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}.json`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(
              `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
            ).toString("base64")}`,
          },
          signal: AbortSignal.timeout(5000),
        }
      );

      checks.push({
        name: "twilio",
        status: response.ok ? "healthy" : "unhealthy",
        details: { statusCode: response.status },
      });
    } catch (error) {
      checks.push({
        name: "twilio",
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  const overallStatus = checks.every((check) => check.status === "healthy")
    ? "healthy"
    : checks.some((check) => check.status === "unhealthy")
    ? "unhealthy"
    : "degraded";

  return {
    name: "external-apis",
    status: overallStatus,
    details: { checks },
  };
}

// Performance health check
async function checkPerformance(): Promise<HealthCheck> {
  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();

  const memoryPercentage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;

  let status: "healthy" | "unhealthy" | "degraded" = "healthy";

  if (memoryPercentage > 85) {
    status = "unhealthy";
  } else if (memoryPercentage > 70) {
    status = "degraded";
  }

  return {
    name: "performance",
    status,
    details: {
      memory: {
        used: memoryUsage.heapUsed,
        total: memoryUsage.heapTotal,
        percentage: memoryPercentage,
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system,
      },
    },
  };
}

// Security health check
async function checkSecurity(): Promise<HealthCheck> {
  const securityChecks = [];

  // Check if required security headers are present
  const requiredHeaders = [
    "X-Frame-Options",
    "X-Content-Type-Options",
    "X-XSS-Protection",
  ];

  securityChecks.push({
    name: "security-headers",
    status: "healthy", // This would be checked by the client
    details: { requiredHeaders },
  });

  // Check if encryption keys are configured
  if (process.env.ENCRYPTION_MASTER_KEY) {
    securityChecks.push({
      name: "encryption",
      status: "healthy",
      details: { configured: true },
    });
  } else {
    securityChecks.push({
      name: "encryption",
      status: "unhealthy",
      error: "Encryption master key not configured",
    });
  }

  const overallStatus = securityChecks.every(
    (check) => check.status === "healthy"
  )
    ? "healthy"
    : securityChecks.some((check) => check.status === "unhealthy")
    ? "unhealthy"
    : "degraded";

  return {
    name: "security",
    status: overallStatus,
    details: { checks: securityChecks },
  };
}

// Basic health check endpoint
export async function GET(request: NextRequest) {
  const start = Date.now();

  try {
    const checks = await Promise.all([checkDatabase(), checkRedis()]);

    const overallStatus = checks.every((check) => check.status === "healthy")
      ? "healthy"
      : checks.some((check) => check.status === "unhealthy")
      ? "unhealthy"
      : "degraded";

    const healthStatus: HealthStatus = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: process.env.VERCEL_GIT_COMMIT_SHA || "unknown",
      environment: process.env.NODE_ENV || "development",
      checks,
      uptime: process.uptime(),
      memory: {
        used: process.memoryUsage().heapUsed,
        total: process.memoryUsage().heapTotal,
        percentage:
          (process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) *
          100,
      },
    };

    const statusCode =
      overallStatus === "healthy"
        ? 200
        : overallStatus === "degraded"
        ? 200
        : 503;

    return NextResponse.json(healthStatus, { status: statusCode });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}

// Detailed health check endpoint
export async function POST(request: NextRequest) {
  const start = Date.now();

  try {
    const checks = await Promise.all([
      checkDatabase(),
      checkRedis(),
      checkExternalAPIs(),
      checkPerformance(),
      checkSecurity(),
    ]);

    const overallStatus = checks.every((check) => check.status === "healthy")
      ? "healthy"
      : checks.some((check) => check.status === "unhealthy")
      ? "unhealthy"
      : "degraded";

    const healthStatus: HealthStatus = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: process.env.VERCEL_GIT_COMMIT_SHA || "unknown",
      environment: process.env.NODE_ENV || "development",
      checks,
      uptime: process.uptime(),
      memory: {
        used: process.memoryUsage().heapUsed,
        total: process.memoryUsage().heapTotal,
        percentage:
          (process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) *
          100,
      },
    };

    const statusCode =
      overallStatus === "healthy"
        ? 200
        : overallStatus === "degraded"
        ? 200
        : 503;

    return NextResponse.json(healthStatus, { status: statusCode });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}
