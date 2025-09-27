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


import { PrismaClient } from "@prisma/client";
import {
  DataSourceConnection,
  DataSourceType,
  ConnectionStatus,
  ConnectionData,
  ConnectionTestResult,
  SyncResult,
} from "@/types/data-source";

const prisma = new PrismaClient();

export class DataSourceService {
  /**
   * Create a new data source connection
   */
  static async createConnection(
    userId: string,
    sourceType: DataSourceType,
    connectionData: ConnectionData
  ): Promise<DataSourceConnection> {
    const connection = await prisma.dataSourceConnection.create({
      data: {
        userId,
        sourceType,
        connectionData: connectionData as any,
        status: "pending",
      },
    });

    return connection as DataSourceConnection;
  }

  /**
   * Get all connections for a user
   */
  static async getUserConnections(
    userId: string
  ): Promise<DataSourceConnection[]> {
    const connections = await prisma.dataSourceConnection.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return connections as DataSourceConnection[];
  }

  /**
   * Get a specific connection by ID
   */
  static async getConnection(
    connectionId: string
  ): Promise<DataSourceConnection | null> {
    const connection = await prisma.dataSourceConnection.findUnique({
      where: { id: connectionId },
    });

    return connection as DataSourceConnection | null;
  }

  /**
   * Update connection status
   */
  static async updateConnectionStatus(
    connectionId: string,
    status: ConnectionStatus,
    connectionData?: Partial<ConnectionData>
  ): Promise<DataSourceConnection> {
    const updateData: any = { status };

    if (connectionData) {
      updateData.connectionData = connectionData;
    }

    const connection = await prisma.dataSourceConnection.update({
      where: { id: connectionId },
      data: updateData,
    });

    return connection as DataSourceConnection;
  }

  /**
   * Update last sync time
   */
  static async updateLastSync(connectionId: string): Promise<void> {
    await prisma.dataSourceConnection.update({
      where: { id: connectionId },
      data: { lastSync: new Date() },
    });
  }

  /**
   * Delete a connection
   */
  static async deleteConnection(connectionId: string): Promise<void> {
    await prisma.dataSourceConnection.delete({
      where: { id: connectionId },
    });
  }

  /**
   * Test connection to data source
   */
  static async testConnection(
    connectionId: string
  ): Promise<ConnectionTestResult> {
    const connection = await this.getConnection(connectionId);

    if (!connection) {
      return {
        success: false,
        message: "Connection not found",
        error: "CONNECTION_NOT_FOUND",
      };
    }

    try {
      switch (connection.sourceType) {
        case "gtm":
          return await this.testGTMConnection(connection);
        case "facebook":
          return await this.testFacebookConnection(connection);
        case "shopify":
          return await this.testShopifyConnection(connection);
        default:
          return {
            success: false,
            message: "Unknown data source type",
            error: "UNKNOWN_SOURCE_TYPE",
          };
      }
    } catch (error) {
      return {
        success: false,
        message: "Connection test failed",
        error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
      };
    }
  }

  /**
   * Test Google Tag Manager connection
   */
  private static async testGTMConnection(
    connection: DataSourceConnection
  ): Promise<ConnectionTestResult> {
    const { gtm, accessToken } = connection.connectionData;

    if (!accessToken || !gtm?.accountId) {
      return {
        success: false,
        message: "Missing GTM credentials",
        error: "MISSING_CREDENTIALS",
      };
    }

    try {
      // Simulate API call to GTM
      const response = await fetch(
        `https://www.googleapis.com/tagmanager/v2/accounts/${gtm.accountId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          message: "GTM connection successful",
          data: {
            accountName: data.name,
            accountId: data.accountId,
          },
        };
      } else {
        return {
          success: false,
          message: "GTM API authentication failed",
          error: "AUTH_FAILED",
        };
      }
    } catch (error) {
      return {
        success: false,
        message: "Failed to connect to GTM",
        error: error instanceof Error ? error.message : "NETWORK_ERROR",
      };
    }
  }

  /**
   * Test Facebook Pixel connection
   */
  private static async testFacebookConnection(
    connection: DataSourceConnection
  ): Promise<ConnectionTestResult> {
    const { facebook, accessToken } = connection.connectionData;

    if (!accessToken || !facebook?.pixelId) {
      return {
        success: false,
        message: "Missing Facebook credentials",
        error: "MISSING_CREDENTIALS",
      };
    }

    try {
      // Simulate API call to Facebook
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${facebook.pixelId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          message: "Facebook Pixel connection successful",
          data: {
            pixelName: data.name,
            pixelId: data.id,
          },
        };
      } else {
        return {
          success: false,
          message: "Facebook API authentication failed",
          error: "AUTH_FAILED",
        };
      }
    } catch (error) {
      return {
        success: false,
        message: "Failed to connect to Facebook",
        error: error instanceof Error ? error.message : "NETWORK_ERROR",
      };
    }
  }

  /**
   * Test Shopify connection
   */
  private static async testShopifyConnection(
    connection: DataSourceConnection
  ): Promise<ConnectionTestResult> {
    const { shopify, accessToken } = connection.connectionData;

    if (!accessToken || !shopify?.shopDomain) {
      return {
        success: false,
        message: "Missing Shopify credentials",
        error: "MISSING_CREDENTIALS",
      };
    }

    try {
      // Simulate API call to Shopify
      const response = await fetch(
        `https://${shopify.shopDomain}/admin/api/2023-10/shop.json`,
        {
          headers: {
            "X-Shopify-Access-Token": accessToken,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          message: "Shopify connection successful",
          data: {
            shopName: data.shop.name,
            shopDomain: data.shop.domain,
            currency: data.shop.currency,
          },
        };
      } else {
        return {
          success: false,
          message: "Shopify API authentication failed",
          error: "AUTH_FAILED",
        };
      }
    } catch (error) {
      return {
        success: false,
        message: "Failed to connect to Shopify",
        error: error instanceof Error ? error.message : "NETWORK_ERROR",
      };
    }
  }

  /**
   * Sync data from a connection
   */
  static async syncConnectionData(connectionId: string): Promise<SyncResult> {
    const connection = await this.getConnection(connectionId);

    if (!connection) {
      return {
        success: false,
        recordsProcessed: 0,
        lastSyncTime: new Date(),
        error: "Connection not found",
      };
    }

    try {
      let recordsProcessed = 0;

      switch (connection.sourceType) {
        case "gtm":
          recordsProcessed = await this.syncGTMData(connection);
          break;
        case "facebook":
          recordsProcessed = await this.syncFacebookData(connection);
          break;
        case "shopify":
          recordsProcessed = await this.syncShopifyData(connection);
          break;
        default:
          throw new Error("Unknown data source type");
      }

      // Update last sync time
      await this.updateLastSync(connectionId);

      return {
        success: true,
        recordsProcessed,
        lastSyncTime: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        recordsProcessed: 0,
        lastSyncTime: new Date(),
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Sync GTM data
   */
  private static async syncGTMData(
    connection: DataSourceConnection
  ): Promise<number> {
    // Simulate data sync
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return Math.floor(Math.random() * 100) + 50; // Random number of records
  }

  /**
   * Sync Facebook data
   */
  private static async syncFacebookData(
    connection: DataSourceConnection
  ): Promise<number> {
    // Simulate data sync
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return Math.floor(Math.random() * 200) + 100; // Random number of records
  }

  /**
   * Sync Shopify data
   */
  private static async syncShopifyData(
    connection: DataSourceConnection
  ): Promise<number> {
    // Simulate data sync
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return Math.floor(Math.random() * 300) + 150; // Random number of records
  }

  /**
   * Get connection health status
   */
  static async getConnectionHealth(connectionId: string): Promise<{
    status: ConnectionStatus;
    lastSync?: Date;
    isHealthy: boolean;
    issues: string[];
  }> {
    const connection = await this.getConnection(connectionId);

    if (!connection) {
      return {
        status: "error",
        isHealthy: false,
        issues: ["Connection not found"],
      };
    }

    const issues: string[] = [];
    let isHealthy = true;

    // Check if connection is expired
    if (
      connection.connectionData.expiresAt &&
      new Date() > connection.connectionData.expiresAt
    ) {
      issues.push("Access token expired");
      isHealthy = false;
    }

    // Check if last sync is too old (more than 24 hours)
    if (connection.lastSync) {
      const hoursSinceLastSync =
        (Date.now() - connection.lastSync.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLastSync > 24) {
        issues.push("Data sync is outdated");
        isHealthy = false;
      }
    } else {
      issues.push("No data sync performed");
      isHealthy = false;
    }

    return {
      status: connection.status,
      lastSync: connection.lastSync,
      isHealthy,
      issues,
    };
  }
}
