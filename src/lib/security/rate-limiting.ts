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

// Rate limiting configuration
export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  keyGenerator?: (request: NextRequest) => string; // Function to generate unique keys
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
  message?: string; // Error message when limit is exceeded
  statusCode?: number; // HTTP status code when limit is exceeded
}

// Default rate limit configurations
export const rateLimitConfigs = {
  // General API rate limiting
  api: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    message: "Too many requests, please try again later",
    statusCode: 429,
  },

  // Authentication endpoints
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
    message: "Too many authentication attempts, please try again later",
    statusCode: 429,
  },

  // AI chat endpoints
  chat: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,
    message: "Too many chat requests, please slow down",
    statusCode: 429,
  },

  // File upload endpoints
  upload: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 5,
    message: "Too many file uploads, please try again later",
    statusCode: 429,
  },

  // Analytics endpoints
  analytics: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30,
    message: "Too many analytics requests, please slow down",
    statusCode: 429,
  },

  // Campaign creation
  campaign: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 10,
    message: "Too many campaign creations, please try again later",
    statusCode: 429,
  },
};

// In-memory store for rate limiting (in production, use Redis)
class RateLimitStore {
  private store = new Map<string, { count: number; resetTime: number }>();

  get(key: string): { count: number; resetTime: number } | undefined {
    const entry = this.store.get(key);
    if (entry && entry.resetTime < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry;
  }

  set(key: string, count: number, resetTime: number): void {
    this.store.set(key, { count, resetTime });
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  // Clean up expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (entry.resetTime < now) {
        this.store.delete(key);
      }
    }
  }
}

const rateLimitStore = new RateLimitStore();

// Clean up expired entries every 5 minutes
setInterval(() => {
  rateLimitStore.cleanup();
}, 5 * 60 * 1000);

// Default key generator (uses IP address)
function defaultKeyGenerator(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0] : request.ip || "unknown";
  return `rate_limit:${ip}`;
}

// User-based key generator
function userKeyGenerator(request: NextRequest): string {
  const userId = request.headers.get("x-user-id") || "anonymous";
  return `rate_limit:user:${userId}`;
}

// API key-based generator
function apiKeyGenerator(request: NextRequest): string {
  const apiKey = request.headers.get("x-api-key") || "no-key";
  return `rate_limit:api:${apiKey}`;
}

// Rate limiting middleware
export function rateLimitMiddleware(config: RateLimitConfig) {
  return async (
    request: NextRequest,
    handler: (request: NextRequest) => Promise<NextResponse>
  ) => {
    const keyGenerator = config.keyGenerator || defaultKeyGenerator;
    const key = keyGenerator(request);

    const now = Date.now();
    const windowStart = now - config.windowMs;

    // Get current rate limit data
    const current = rateLimitStore.get(key);

    if (!current) {
      // First request in window
      rateLimitStore.set(key, 1, now + config.windowMs);
    } else if (current.count >= config.maxRequests) {
      // Rate limit exceeded
      const remainingTime = Math.ceil((current.resetTime - now) / 1000);

      return NextResponse.json(
        {
          error: config.message || "Rate limit exceeded",
          retryAfter: remainingTime,
          limit: config.maxRequests,
          remaining: 0,
          resetTime: new Date(current.resetTime).toISOString(),
        },
        {
          status: config.statusCode || 429,
          headers: {
            "Retry-After": remainingTime.toString(),
            "X-RateLimit-Limit": config.maxRequests.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": current.resetTime.toString(),
          },
        }
      );
    } else {
      // Increment counter
      rateLimitStore.set(key, current.count + 1, current.resetTime);
    }

    // Execute the handler
    const response = await handler(request);

    // Add rate limit headers to response
    const currentData = rateLimitStore.get(key);
    if (currentData) {
      const remaining = Math.max(0, config.maxRequests - currentData.count);
      response.headers.set("X-RateLimit-Limit", config.maxRequests.toString());
      response.headers.set("X-RateLimit-Remaining", remaining.toString());
      response.headers.set(
        "X-RateLimit-Reset",
        currentData.resetTime.toString()
      );
    }

    return response;
  };
}

// Rate limit checker (for use in API routes)
export function checkRateLimit(
  request: NextRequest,
  config: RateLimitConfig
): {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
} {
  const keyGenerator = config.keyGenerator || defaultKeyGenerator;
  const key = keyGenerator(request);

  const now = Date.now();
  const current = rateLimitStore.get(key);

  if (!current) {
    rateLimitStore.set(key, 1, now + config.windowMs);
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: now + config.windowMs,
    };
  }

  if (current.count >= config.maxRequests) {
    const retryAfter = Math.ceil((current.resetTime - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      resetTime: current.resetTime,
      retryAfter,
    };
  }

  rateLimitStore.set(key, current.count + 1, current.resetTime);
  return {
    allowed: true,
    remaining: config.maxRequests - current.count - 1,
    resetTime: current.resetTime,
  };
}

// Create rate limit response
export function createRateLimitResponse(
  config: RateLimitConfig,
  retryAfter: number
): NextResponse {
  return NextResponse.json(
    {
      error: config.message || "Rate limit exceeded",
      retryAfter,
      limit: config.maxRequests,
      remaining: 0,
    },
    {
      status: config.statusCode || 429,
      headers: {
        "Retry-After": retryAfter.toString(),
        "X-RateLimit-Limit": config.maxRequests.toString(),
        "X-RateLimit-Remaining": "0",
      },
    }
  );
}

// Rate limiting for specific endpoints
export const endpointRateLimits = {
  "/api/auth/signin": rateLimitConfigs.auth,
  "/api/auth/signup": rateLimitConfigs.auth,
  "/api/ai/chat": rateLimitConfigs.chat,
  "/api/ai/chat/stream": rateLimitConfigs.chat,
  "/api/campaigns": rateLimitConfigs.campaign,
  "/api/campaigns/generate": rateLimitConfigs.campaign,
  "/api/analytics": rateLimitConfigs.analytics,
  "/api/data-sources": rateLimitConfigs.api,
  "/api/upload": rateLimitConfigs.upload,
};

// Get rate limit config for endpoint
export function getRateLimitConfig(pathname: string): RateLimitConfig | null {
  // Check for exact match first
  if (endpointRateLimits[pathname as keyof typeof endpointRateLimits]) {
    return endpointRateLimits[pathname as keyof typeof endpointRateLimits];
  }

  // Check for pattern match
  for (const [pattern, config] of Object.entries(endpointRateLimits)) {
    if (pathname.startsWith(pattern)) {
      return config;
    }
  }

  // Return default API rate limit
  return rateLimitConfigs.api;
}

// Rate limit logging
export function logRateLimit(
  request: NextRequest,
  config: RateLimitConfig,
  allowed: boolean
) {
  const keyGenerator = config.keyGenerator || defaultKeyGenerator;
  const key = keyGenerator(request);

  console.log("Rate Limit Check:", {
    key,
    path: request.nextUrl.pathname,
    method: request.method,
    allowed,
    limit: config.maxRequests,
    windowMs: config.windowMs,
    timestamp: new Date().toISOString(),
  });
}

// Export rate limiting utilities
export const rateLimitUtils = {
  rateLimitMiddleware,
  checkRateLimit,
  createRateLimitResponse,
  getRateLimitConfig,
  logRateLimit,
  rateLimitConfigs,
  endpointRateLimits,
  keyGenerators: {
    default: defaultKeyGenerator,
    user: userKeyGenerator,
    apiKey: apiKeyGenerator,
  },
};
