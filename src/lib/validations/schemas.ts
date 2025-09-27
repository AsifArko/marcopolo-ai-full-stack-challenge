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

import { z } from "zod";

// Base validation schemas
export const emailSchema = z.string().email("Invalid email address");
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be less than 128 characters")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Password must contain at least one lowercase letter, one uppercase letter, and one number"
  );

export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must be less than 100 characters")
  .regex(/^[a-zA-Z\s]+$/, "Name can only contain letters and spaces");

export const urlSchema = z.string().url("Invalid URL format");

// User validation schemas
export const userRegistrationSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    name: nameSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const userLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const userUpdateSchema = z.object({
  name: nameSchema.optional(),
  email: emailSchema.optional(),
  image: urlSchema.optional(),
});

// Campaign validation schemas
export const campaignCreateSchema = z
  .object({
    name: z
      .string()
      .min(1, "Campaign name is required")
      .max(200, "Campaign name must be less than 200 characters"),
    description: z
      .string()
      .max(1000, "Description must be less than 1000 characters")
      .optional(),
    channels: z
      .array(z.enum(["email", "sms", "push", "whatsapp"]))
      .min(1, "At least one channel must be selected"),
    targetAudience: z
      .object({
        demographics: z
          .object({
            ageRange: z
              .tuple([z.number().min(13), z.number().max(100)])
              .optional(),
            gender: z.enum(["male", "female", "other", "all"]).optional(),
            location: z.string().max(100).optional(),
          })
          .optional(),
        interests: z.array(z.string().max(50)).max(20).optional(),
        behaviors: z.array(z.string().max(50)).max(20).optional(),
      })
      .optional(),
    budget: z
      .object({
        total: z
          .number()
          .min(0, "Budget must be positive")
          .max(1000000, "Budget too large"),
        daily: z.number().min(0).max(100000).optional(),
      })
      .optional(),
    schedule: z
      .object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        timezone: z.string().max(50).optional(),
      })
      .optional(),
  })
  .refine(
    (data) => {
      if (data.schedule?.startDate && data.schedule?.endDate) {
        return data.schedule.startDate < data.schedule.endDate;
      }
      return true;
    },
    {
      message: "End date must be after start date",
      path: ["schedule", "endDate"],
    }
  );

export const campaignUpdateSchema = z.object({
  name: z
    .string()
    .min(1, "Campaign name is required")
    .max(200, "Campaign name must be less than 200 characters")
    .optional(),
  description: z
    .string()
    .max(1000, "Description must be less than 1000 characters")
    .optional(),
  channels: z
    .array(z.enum(["email", "sms", "push", "whatsapp"]))
    .min(1, "At least one channel must be selected")
    .optional(),
  targetAudience: z
    .object({
      demographics: z
        .object({
          ageRange: z
            .tuple([z.number().min(13), z.number().max(100)])
            .optional(),
          gender: z.enum(["male", "female", "other", "all"]).optional(),
          location: z.string().max(100).optional(),
        })
        .optional(),
      interests: z.array(z.string().max(50)).max(20).optional(),
      behaviors: z.array(z.string().max(50)).max(20).optional(),
    })
    .optional(),
  budget: z
    .object({
      total: z
        .number()
        .min(0, "Budget must be positive")
        .max(1000000, "Budget too large"),
      daily: z.number().min(0).max(100000).optional(),
    })
    .optional(),
  schedule: z
    .object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      timezone: z.string().max(50).optional(),
    })
    .optional(),
});

// Data source validation schemas
export const dataSourceCreateSchema = z.object({
  name: z
    .string()
    .min(1, "Data source name is required")
    .max(100, "Name must be less than 100 characters"),
  type: z.enum(["database", "api", "file", "email", "crm", "analytics"]),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional(),
  config: z.record(z.any()).refine((config) => {
    // Basic validation for required config fields based on type
    return Object.keys(config).length > 0;
  }, "Configuration is required"),
  credentials: z
    .object({
      encrypted: z.boolean().default(false),
      fields: z.record(z.string()),
    })
    .optional(),
});

export const dataSourceUpdateSchema = dataSourceCreateSchema.partial();

// Analytics validation schemas
export const analyticsQuerySchema = z
  .object({
    campaignId: z.string().uuid().optional(),
    metrics: z
      .array(
        z.enum([
          "impressions",
          "clicks",
          "conversions",
          "revenue",
          "engagement",
        ])
      )
      .min(1, "At least one metric must be selected"),
    aggregation: z
      .enum(["hourly", "daily", "weekly", "monthly"])
      .default("daily"),
    startDate: z.date().optional(),
    endDate: z.date().optional(),
    channels: z.array(z.string()).optional(),
    filters: z.record(z.any()).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: "Start date must be before or equal to end date",
      path: ["startDate"],
    }
  );

// AI Chat validation schemas
export const chatMessageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(4000, "Message too long"),
  role: z.enum(["user", "assistant", "system"]),
  metadata: z.record(z.any()).optional(),
});

// Multi-channel campaign validation
export const multiChannelCampaignSchema = z.object({
  name: z.string().min(1, "Campaign name is required").max(200),
  description: z.string().max(1000).optional(),
  channels: z
    .array(
      z.object({
        type: z.enum(["email", "sms", "push", "whatsapp"]),
        config: z.record(z.any()),
        enabled: z.boolean().default(true),
      })
    )
    .min(1, "At least one channel must be configured"),
  coordination: z
    .object({
      timing: z
        .enum(["simultaneous", "sequential", "conditional"])
        .default("simultaneous"),
      rules: z
        .array(
          z.object({
            condition: z.string(),
            action: z.string(),
          })
        )
        .optional(),
    })
    .optional(),
});

// Performance monitoring validation
export const performanceMetricSchema = z.object({
  metricType: z.enum([
    "page_load_time",
    "api_response_time",
    "error_rate",
    "throughput",
  ]),
  value: z.number().min(0, "Value must be positive"),
  timestamp: z.date().default(() => new Date()),
  metadata: z.record(z.any()).optional(),
});

// Security validation schemas
export const securityAlertSchema = z.object({
  type: z.enum([
    "suspicious_activity",
    "rate_limit_exceeded",
    "unauthorized_access",
    "data_breach",
  ]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  description: z.string().min(1, "Description is required").max(500),
  metadata: z.record(z.any()).optional(),
});

// API request validation
export const apiRequestSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]),
  path: z.string().min(1, "Path is required"),
  headers: z.record(z.string()).optional(),
  body: z.any().optional(),
  query: z.record(z.string()).optional(),
});

// File upload validation
export const fileUploadSchema = z.object({
  filename: z.string().min(1, "Filename is required").max(255),
  mimetype: z.string().min(1, "MIME type is required"),
  size: z
    .number()
    .min(1, "File size must be positive")
    .max(10 * 1024 * 1024, "File size must be less than 10MB"),
  content: z.string().optional(),
});

// Export all schemas
export const validationSchemas = {
  user: {
    registration: userRegistrationSchema,
    login: userLoginSchema,
    update: userUpdateSchema,
  },
  campaign: {
    create: campaignCreateSchema,
    update: campaignUpdateSchema,
  },
  dataSource: {
    create: dataSourceCreateSchema,
    update: dataSourceUpdateSchema,
  },
  analytics: {
    query: analyticsQuerySchema,
  },
  chat: {
    message: chatMessageSchema,
  },
  multiChannel: {
    campaign: multiChannelCampaignSchema,
  },
  performance: {
    metric: performanceMetricSchema,
  },
  security: {
    alert: securityAlertSchema,
  },
  api: {
    request: apiRequestSchema,
  },
  file: {
    upload: fileUploadSchema,
  },
} as const;

// Type exports
export type UserRegistrationInput = z.infer<typeof userRegistrationSchema>;
export type UserLoginInput = z.infer<typeof userLoginSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
export type CampaignCreateInput = z.infer<typeof campaignCreateSchema>;
export type CampaignUpdateInput = z.infer<typeof campaignUpdateSchema>;
export type DataSourceCreateInput = z.infer<typeof dataSourceCreateSchema>;
export type DataSourceUpdateInput = z.infer<typeof dataSourceUpdateSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type MultiChannelCampaignInput = z.infer<
  typeof multiChannelCampaignSchema
>;
export type PerformanceMetricInput = z.infer<typeof performanceMetricSchema>;
export type SecurityAlertInput = z.infer<typeof securityAlertSchema>;
export type ApiRequestInput = z.infer<typeof apiRequestSchema>;
export type FileUploadInput = z.infer<typeof fileUploadSchema>;
