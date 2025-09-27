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

// CORS configuration
export interface CorsConfig {
  origin: string | string[] | boolean;
  methods: string[];
  allowedHeaders: string[];
  credentials: boolean;
  maxAge: number;
}

// Default CORS configuration
export const defaultCorsConfig: CorsConfig = {
  origin:
    process.env.NODE_ENV === "production"
      ? process.env.ALLOWED_ORIGINS?.split(",") || ["https://yourdomain.com"]
      : ["http://localhost:3000", "http://localhost:3001"],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
    "Access-Control-Request-Method",
    "Access-Control-Request-Headers",
    "X-API-Key",
    "X-Client-Version",
  ],
  credentials: true,
  maxAge: 86400, // 24 hours
};

// CORS middleware
export function corsMiddleware(config: CorsConfig = defaultCorsConfig) {
  return (request: NextRequest) => {
    const origin = request.headers.get("origin");
    const isAllowedOrigin = checkOrigin(origin, config.origin);

    const headers = new Headers();

    // Set CORS headers
    if (isAllowedOrigin) {
      headers.set("Access-Control-Allow-Origin", origin || "*");
    } else if (config.origin === true) {
      headers.set("Access-Control-Allow-Origin", origin || "*");
    } else if (Array.isArray(config.origin) && config.origin.length > 0) {
      headers.set("Access-Control-Allow-Origin", config.origin[0]);
    }

    headers.set("Access-Control-Allow-Methods", config.methods.join(", "));
    headers.set(
      "Access-Control-Allow-Headers",
      config.allowedHeaders.join(", ")
    );
    headers.set("Access-Control-Max-Age", config.maxAge.toString());

    if (config.credentials) {
      headers.set("Access-Control-Allow-Credentials", "true");
    }

    // Handle preflight requests
    if (request.method === "OPTIONS") {
      return new NextResponse(null, {
        status: 200,
        headers,
      });
    }

    return headers;
  };
}

// Check if origin is allowed
function checkOrigin(
  origin: string | null,
  allowedOrigins: string | string[] | boolean
): boolean {
  if (!origin) return false;

  if (allowedOrigins === true) return true;
  if (allowedOrigins === false) return false;

  if (typeof allowedOrigins === "string") {
    return origin === allowedOrigins || allowedOrigins === "*";
  }

  if (Array.isArray(allowedOrigins)) {
    return allowedOrigins.includes(origin) || allowedOrigins.includes("*");
  }

  return false;
}

// CORS handler for API routes
export function handleCors(
  request: NextRequest,
  config: CorsConfig = defaultCorsConfig
) {
  const corsHeaders = corsMiddleware(config)(request);

  // If it's a preflight request, return the CORS response
  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  return corsHeaders;
}

// Apply CORS to response
export function applyCorsHeaders(
  response: NextResponse,
  corsHeaders: Headers
): NextResponse {
  corsHeaders.forEach((value, key) => {
    response.headers.set(key, value);
  });

  return response;
}

// CORS configuration for different environments
export const corsConfigs = {
  development: {
    ...defaultCorsConfig,
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
    ],
  },
  staging: {
    ...defaultCorsConfig,
    origin: process.env.STAGING_ORIGINS?.split(",") || [
      "https://staging.yourdomain.com",
    ],
  },
  production: {
    ...defaultCorsConfig,
    origin: process.env.PRODUCTION_ORIGINS?.split(",") || [
      "https://yourdomain.com",
    ],
    maxAge: 3600, // 1 hour for production
  },
};

// Get CORS config based on environment
export function getCorsConfig(): CorsConfig {
  const env = process.env.NODE_ENV || "development";
  return (
    corsConfigs[env as keyof typeof corsConfigs] || corsConfigs.development
  );
}

// Security-focused CORS configuration
export const secureCorsConfig: CorsConfig = {
  origin: process.env.ALLOWED_ORIGINS?.split(",") || [],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
  maxAge: 1800, // 30 minutes
};

// CORS validation
export function validateCorsRequest(
  request: NextRequest,
  config: CorsConfig
): {
  isValid: boolean;
  reason?: string;
} {
  const origin = request.headers.get("origin");
  const method = request.method;
  const contentType = request.headers.get("content-type");

  // Check origin
  if (!checkOrigin(origin, config.origin)) {
    return {
      isValid: false,
      reason: `Origin ${origin} is not allowed`,
    };
  }

  // Check method
  if (!config.methods.includes(method)) {
    return {
      isValid: false,
      reason: `Method ${method} is not allowed`,
    };
  }

  // Check content type for POST/PUT/PATCH requests
  if (["POST", "PUT", "PATCH"].includes(method)) {
    if (!contentType || !contentType.includes("application/json")) {
      return {
        isValid: false,
        reason:
          "Content-Type must be application/json for POST/PUT/PATCH requests",
      };
    }
  }

  return { isValid: true };
}

// CORS logging
export function logCorsRequest(
  request: NextRequest,
  config: CorsConfig,
  isValid: boolean
) {
  const origin = request.headers.get("origin");
  const method = request.method;
  const userAgent = request.headers.get("user-agent");

  console.log("CORS Request:", {
    origin,
    method,
    userAgent,
    isValid,
    timestamp: new Date().toISOString(),
    config: {
      allowedOrigins: config.origin,
      allowedMethods: config.methods,
    },
  });
}

// Export CORS utilities
export const corsUtils = {
  corsMiddleware,
  handleCors,
  applyCorsHeaders,
  getCorsConfig,
  validateCorsRequest,
  logCorsRequest,
  checkOrigin,
};
