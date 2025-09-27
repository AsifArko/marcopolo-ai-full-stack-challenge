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


export type DataSourceType = "gtm" | "facebook" | "shopify";

export type ConnectionStatus =
  | "active"
  | "inactive"
  | "error"
  | "pending"
  | "expired";

export interface DataSourceConnection {
  id: string;
  userId: string;
  sourceType: DataSourceType;
  status: ConnectionStatus;
  connectionData: ConnectionData;
  lastSync?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConnectionData {
  // Common fields
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: Date;
  scope?: string[];

  // Google Tag Manager specific
  gtm?: {
    accountId: string;
    containerId: string;
    workspaceId?: string;
    apiKey?: string;
  };

  // Facebook Pixel specific
  facebook?: {
    pixelId: string;
    adAccountId?: string;
    businessId?: string;
    appId?: string;
    appSecret?: string;
  };

  // Shopify specific
  shopify?: {
    shopDomain: string;
    apiKey?: string;
    apiSecret?: string;
    webhookSecret?: string;
    accessScopes?: string[];
  };
}

export interface ConnectionTestResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export interface SyncResult {
  success: boolean;
  recordsProcessed: number;
  lastSyncTime: Date;
  error?: string;
}

export interface DataSourceConfig {
  name: string;
  type: DataSourceType;
  description: string;
  icon: string;
  color: string;
  authUrl: string;
  scopes: string[];
  features: string[];
}

export const DATA_SOURCE_CONFIGS: Record<DataSourceType, DataSourceConfig> = {
  gtm: {
    name: "Google Tag Manager",
    type: "gtm",
    description: "Track website events and user interactions",
    icon: "📊",
    color: "blue",
    authUrl: "/api/auth/google-tag-manager",
    scopes: ["https://www.googleapis.com/auth/tagmanager.readonly"],
    features: [
      "Event tracking",
      "User behavior analysis",
      "Conversion tracking",
      "Custom dimensions",
    ],
  },
  facebook: {
    name: "Facebook Pixel",
    type: "facebook",
    description: "Track conversions and optimize ad campaigns",
    icon: "📱",
    color: "purple",
    authUrl: "/api/auth/facebook-pixel",
    scopes: ["ads_read", "ads_management"],
    features: [
      "Conversion tracking",
      "Audience insights",
      "Ad optimization",
      "Retargeting data",
    ],
  },
  shopify: {
    name: "Shopify",
    type: "shopify",
    description: "E-commerce data and customer insights",
    icon: "🛍️",
    color: "green",
    authUrl: "/api/auth/shopify",
    scopes: ["read_products", "read_orders", "read_customers"],
    features: [
      "Product catalog",
      "Order history",
      "Customer data",
      "Sales analytics",
    ],
  },
};
