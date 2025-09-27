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
import { ZodSchema, ZodError } from "zod";
import { validationSchemas } from "./schemas";

// Validation result type
export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: Record<string, string[]>;
}

// Generic validation function
export function validateData<T>(
  schema: ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  try {
    const validatedData = schema.parse(data);
    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      const errors: Record<string, string[]> = {};
      error.errors.forEach((err) => {
        const path = err.path.join(".");
        if (!errors[path]) {
          errors[path] = [];
        }
        errors[path].push(err.message);
      });
      return {
        success: false,
        errors,
      };
    }
    return {
      success: false,
      errors: { general: ["Validation failed"] },
    };
  }
}

// Sanitize input data
export function sanitizeInput(input: any): any {
  if (typeof input === "string") {
    return input.trim().replace(/[<>]/g, "");
  }
  if (Array.isArray(input)) {
    return input.map(sanitizeInput);
  }
  if (input && typeof input === "object") {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }
  return input;
}

// Validate request body
export function validateRequestBody<T>(
  schema: ZodSchema<T>,
  body: any
): ValidationResult<T> {
  const sanitizedBody = sanitizeInput(body);
  return validateData(schema, sanitizedBody);
}

// Validate query parameters
export function validateQueryParams<T>(
  schema: ZodSchema<T>,
  params: any
): ValidationResult<T> {
  const sanitizedParams = sanitizeInput(params);
  return validateData(schema, sanitizedParams);
}

// Create validation middleware for API routes
export function createValidationMiddleware<T>(schema: ZodSchema<T>) {
  return async (
    request: NextRequest,
    handler: (data: T, request: NextRequest) => Promise<NextResponse>
  ) => {
    try {
      let data: any;

      if (request.method === "GET") {
        // Validate query parameters
        const url = new URL(request.url);
        const params: any = {};
        url.searchParams.forEach((value, key) => {
          params[key] = value;
        });
        const validation = validateQueryParams(schema, params);

        if (!validation.success) {
          return NextResponse.json(
            { error: "Invalid query parameters", details: validation.errors },
            { status: 400 }
          );
        }
        data = validation.data;
      } else {
        // Validate request body
        const body = await request.json();
        const validation = validateRequestBody(schema, body);

        if (!validation.success) {
          return NextResponse.json(
            { error: "Invalid request body", details: validation.errors },
            { status: 400 }
          );
        }
        data = validation.data;
      }

      return await handler(data, request);
    } catch (error) {
      console.error("Validation middleware error:", error);
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }
  };
}

// Validate file uploads
export function validateFileUpload(
  file: File,
  allowedTypes: string[],
  maxSize: number
): ValidationResult<File> {
  const errors: Record<string, string[]> = {};

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.type = [
      `File type ${
        file.type
      } is not allowed. Allowed types: ${allowedTypes.join(", ")}`,
    ];
  }

  // Check file size
  if (file.size > maxSize) {
    errors.size = [
      `File size ${file.size} bytes exceeds maximum allowed size of ${maxSize} bytes`,
    ];
  }

  // Check filename
  if (!file.name || file.name.length === 0) {
    errors.name = ["Filename is required"];
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  return {
    success: true,
    data: file,
  };
}

// Validate email format
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate URL format
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Validate password strength
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Validate SQL injection attempts
export function detectSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
    /(\b(OR|AND)\s+\d+\s*=\s*\d+)/i,
    /(\b(OR|AND)\s+['"]\s*=\s*['"])/i,
    /(UNION\s+SELECT)/i,
    /(DROP\s+TABLE)/i,
    /(INSERT\s+INTO)/i,
    /(UPDATE\s+SET)/i,
    /(DELETE\s+FROM)/i,
  ];

  return sqlPatterns.some((pattern) => pattern.test(input));
}

// Validate XSS attempts
export function detectXSS(input: string): boolean {
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /<object[^>]*>.*?<\/object>/gi,
    /<embed[^>]*>.*?<\/embed>/gi,
    /<link[^>]*>.*?<\/link>/gi,
    /<meta[^>]*>.*?<\/meta>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /onload\s*=/gi,
    /onerror\s*=/gi,
    /onclick\s*=/gi,
    /onmouseover\s*=/gi,
  ];

  return xssPatterns.some((pattern) => pattern.test(input));
}

// Validate input for security threats
export function validateSecurity(input: string): {
  isSafe: boolean;
  threats: string[];
} {
  const threats: string[] = [];

  if (detectSQLInjection(input)) {
    threats.push("SQL injection attempt detected");
  }

  if (detectXSS(input)) {
    threats.push("XSS attempt detected");
  }

  return {
    isSafe: threats.length === 0,
    threats,
  };
}

// Rate limiting validation
export function validateRateLimit(
  identifier: string,
  limit: number,
  windowMs: number,
  requests: Map<string, { count: number; resetTime: number }>
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  // Clean up old entries
  for (const [key, value] of requests.entries()) {
    if (value.resetTime < windowStart) {
      requests.delete(key);
    }
  }

  const current = requests.get(identifier);

  if (!current) {
    requests.set(identifier, { count: 1, resetTime: now + windowMs });
    return {
      allowed: true,
      remaining: limit - 1,
      resetTime: now + windowMs,
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: current.resetTime,
    };
  }

  current.count++;
  return {
    allowed: true,
    remaining: limit - current.count,
    resetTime: current.resetTime,
  };
}

// Export validation utilities
export const validationUtils = {
  validateData,
  sanitizeInput,
  validateRequestBody,
  validateQueryParams,
  createValidationMiddleware,
  validateFileUpload,
  validateEmail,
  validateUrl,
  validatePasswordStrength,
  detectSQLInjection,
  detectXSS,
  validateSecurity,
  validateRateLimit,
};
