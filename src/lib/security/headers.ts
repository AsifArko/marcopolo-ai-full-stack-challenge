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

// Security headers configuration
export interface SecurityHeadersConfig {
  contentSecurityPolicy?: string;
  strictTransportSecurity?: string;
  xFrameOptions?: string;
  xContentTypeOptions?: string;
  xXSSProtection?: string;
  referrerPolicy?: string;
  permissionsPolicy?: string;
  crossOriginEmbedderPolicy?: string;
  crossOriginOpenerPolicy?: string;
  crossOriginResourcePolicy?: string;
}

// Default security headers
export const defaultSecurityHeaders: SecurityHeadersConfig = {
  contentSecurityPolicy: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https: wss:",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; "),

  strictTransportSecurity: "max-age=31536000; includeSubDomains; preload",

  xFrameOptions: "DENY",

  xContentTypeOptions: "nosniff",

  xXSSProtection: "1; mode=block",

  referrerPolicy: "strict-origin-when-cross-origin",

  permissionsPolicy: [
    "camera=()",
    "microphone=()",
    "geolocation=()",
    "interest-cohort=()",
    "payment=()",
    "usb=()",
    "magnetometer=()",
    "gyroscope=()",
    "accelerometer=()",
  ].join(", "),

  crossOriginEmbedderPolicy: "require-corp",

  crossOriginOpenerPolicy: "same-origin",

  crossOriginResourcePolicy: "same-origin",
};

// Development security headers (more permissive)
export const developmentSecurityHeaders: SecurityHeadersConfig = {
  contentSecurityPolicy: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https: wss: ws:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; "),

  xFrameOptions: "SAMEORIGIN",

  xContentTypeOptions: "nosniff",

  xXSSProtection: "1; mode=block",

  referrerPolicy: "no-referrer-when-downgrade",
};

// Apply security headers to response
export function applySecurityHeaders(
  response: NextResponse,
  config: SecurityHeadersConfig = defaultSecurityHeaders
): NextResponse {
  // Content Security Policy
  if (config.contentSecurityPolicy) {
    response.headers.set(
      "Content-Security-Policy",
      config.contentSecurityPolicy
    );
  }

  // HTTP Strict Transport Security
  if (config.strictTransportSecurity) {
    response.headers.set(
      "Strict-Transport-Security",
      config.strictTransportSecurity
    );
  }

  // X-Frame-Options
  if (config.xFrameOptions) {
    response.headers.set("X-Frame-Options", config.xFrameOptions);
  }

  // X-Content-Type-Options
  if (config.xContentTypeOptions) {
    response.headers.set("X-Content-Type-Options", config.xContentTypeOptions);
  }

  // X-XSS-Protection
  if (config.xXSSProtection) {
    response.headers.set("X-XSS-Protection", config.xXSSProtection);
  }

  // Referrer Policy
  if (config.referrerPolicy) {
    response.headers.set("Referrer-Policy", config.referrerPolicy);
  }

  // Permissions Policy
  if (config.permissionsPolicy) {
    response.headers.set("Permissions-Policy", config.permissionsPolicy);
  }

  // Cross-Origin Embedder Policy
  if (config.crossOriginEmbedderPolicy) {
    response.headers.set(
      "Cross-Origin-Embedder-Policy",
      config.crossOriginEmbedderPolicy
    );
  }

  // Cross-Origin Opener Policy
  if (config.crossOriginOpenerPolicy) {
    response.headers.set(
      "Cross-Origin-Opener-Policy",
      config.crossOriginOpenerPolicy
    );
  }

  // Cross-Origin Resource Policy
  if (config.crossOriginResourcePolicy) {
    response.headers.set(
      "Cross-Origin-Resource-Policy",
      config.crossOriginResourcePolicy
    );
  }

  return response;
}

// Get security headers config based on environment
export function getSecurityHeadersConfig(): SecurityHeadersConfig {
  const env = process.env.NODE_ENV || "development";

  if (env === "production") {
    return defaultSecurityHeaders;
  }

  return developmentSecurityHeaders;
}

// Security headers middleware
export function securityHeadersMiddleware(config?: SecurityHeadersConfig) {
  return (
    request: NextRequest,
    handler: (request: NextRequest) => Promise<NextResponse>
  ) => {
    return handler(request).then((response) => {
      const securityConfig = config || getSecurityHeadersConfig();
      return applySecurityHeaders(response, securityConfig);
    });
  };
}

// CSP violation reporting
export function createCSPViolationHandler() {
  return async (request: NextRequest) => {
    try {
      const body = await request.json();

      // Log CSP violation
      console.error("CSP Violation:", {
        violation: body,
        timestamp: new Date().toISOString(),
        userAgent: request.headers.get("user-agent"),
        referer: request.headers.get("referer"),
      });

      // In production, you might want to send this to a monitoring service
      // await sendToMonitoringService(body);

      return NextResponse.json({ status: "received" });
    } catch (error) {
      console.error("Error processing CSP violation:", error);
      return NextResponse.json(
        { error: "Invalid CSP violation report" },
        { status: 400 }
      );
    }
  };
}

// Security headers for API routes
export function getAPISecurityHeaders(): Record<string, string> {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
}

// Security headers for static files
export function getStaticFileSecurityHeaders(): Record<string, string> {
  return {
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
}

// Security headers validation
export function validateSecurityHeaders(headers: Headers): {
  isValid: boolean;
  missing: string[];
  recommendations: string[];
} {
  const requiredHeaders = [
    "X-Content-Type-Options",
    "X-Frame-Options",
    "X-XSS-Protection",
  ];

  const recommendedHeaders = [
    "Content-Security-Policy",
    "Strict-Transport-Security",
    "Referrer-Policy",
    "Permissions-Policy",
  ];

  const missing: string[] = [];
  const recommendations: string[] = [];

  // Check required headers
  requiredHeaders.forEach((header) => {
    if (!headers.get(header)) {
      missing.push(header);
    }
  });

  // Check recommended headers
  recommendedHeaders.forEach((header) => {
    if (!headers.get(header)) {
      recommendations.push(header);
    }
  });

  return {
    isValid: missing.length === 0,
    missing,
    recommendations,
  };
}

// Security headers testing
export function testSecurityHeaders(url: string): Promise<{
  url: string;
  headers: Record<string, string>;
  validation: ReturnType<typeof validateSecurityHeaders>;
}> {
  return fetch(url, { method: "HEAD" }).then((response) => {
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return {
      url,
      headers,
      validation: validateSecurityHeaders(response.headers),
    };
  });
}

// Export security headers utilities
export const securityHeadersUtils = {
  applySecurityHeaders,
  getSecurityHeadersConfig,
  securityHeadersMiddleware,
  createCSPViolationHandler,
  getAPISecurityHeaders,
  getStaticFileSecurityHeaders,
  validateSecurityHeaders,
  testSecurityHeaders,
  configs: {
    default: defaultSecurityHeaders,
    development: developmentSecurityHeaders,
  },
};
