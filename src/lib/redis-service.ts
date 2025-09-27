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


// Redis Service for Server-Side Caching

import { createClient, RedisClientType } from "redis";

class RedisService {
  private client: RedisClientType | null = null;
  private isConnected = false;

  constructor() {
    this.initializeClient();
  }

  private async initializeClient() {
    try {
      // Create Redis client with connection options
      this.client = createClient({
        url: process.env.REDIS_URL || "redis://localhost:6379",
        socket: {
          connectTimeout: 10000,
          lazyConnect: true,
        },
        // Retry configuration
        retryDelayOnFailover: 100,
        retryDelayOnClusterDown: 300,
        maxRetriesPerRequest: 3,
      });

      // Handle connection events
      this.client.on("error", (err) => {
        console.error("Redis Client Error:", err);
        this.isConnected = false;
      });

      this.client.on("connect", () => {
        console.log("Redis Client Connected");
        this.isConnected = true;
      });

      this.client.on("ready", () => {
        console.log("Redis Client Ready");
        this.isConnected = true;
      });

      this.client.on("end", () => {
        console.log("Redis Client Disconnected");
        this.isConnected = false;
      });

      // Connect to Redis
      await this.client.connect();
    } catch (error) {
      console.error("Failed to initialize Redis client:", error);
      this.isConnected = false;
    }
  }

  private async ensureConnection(): Promise<boolean> {
    if (!this.client) {
      await this.initializeClient();
    }

    if (!this.isConnected && this.client) {
      try {
        await this.client.connect();
        return this.isConnected;
      } catch (error) {
        console.error("Failed to connect to Redis:", error);
        return false;
      }
    }

    return this.isConnected;
  }

  /**
   * Set a key-value pair with optional TTL
   */
  async set(key: string, value: any, ttlSeconds?: number): Promise<boolean> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return false;
      }

      const serializedValue = JSON.stringify(value);

      if (ttlSeconds) {
        await this.client.setEx(key, ttlSeconds, serializedValue);
      } else {
        await this.client.set(key, serializedValue);
      }

      return true;
    } catch (error) {
      console.error("Redis SET error:", error);
      return false;
    }
  }

  /**
   * Get a value by key
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return null;
      }

      const value = await this.client.get(key);
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      console.error("Redis GET error:", error);
      return null;
    }
  }

  /**
   * Delete a key
   */
  async del(key: string): Promise<boolean> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return false;
      }

      const result = await this.client.del(key);
      return result > 0;
    } catch (error) {
      console.error("Redis DEL error:", error);
      return false;
    }
  }

  /**
   * Check if a key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return false;
      }

      const result = await this.client.exists(key);
      return result > 0;
    } catch (error) {
      console.error("Redis EXISTS error:", error);
      return false;
    }
  }

  /**
   * Set TTL for a key
   */
  async expire(key: string, ttlSeconds: number): Promise<boolean> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return false;
      }

      const result = await this.client.expire(key, ttlSeconds);
      return result;
    } catch (error) {
      console.error("Redis EXPIRE error:", error);
      return false;
    }
  }

  /**
   * Get TTL for a key
   */
  async ttl(key: string): Promise<number> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return -1;
      }

      return await this.client.ttl(key);
    } catch (error) {
      console.error("Redis TTL error:", error);
      return -1;
    }
  }

  /**
   * Increment a numeric value
   */
  async incr(key: string): Promise<number | null> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return null;
      }

      return await this.client.incr(key);
    } catch (error) {
      console.error("Redis INCR error:", error);
      return null;
    }
  }

  /**
   * Increment a numeric value by a specific amount
   */
  async incrBy(key: string, increment: number): Promise<number | null> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return null;
      }

      return await this.client.incrBy(key, increment);
    } catch (error) {
      console.error("Redis INCRBY error:", error);
      return null;
    }
  }

  /**
   * Get multiple keys at once
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return keys.map(() => null);
      }

      const values = await this.client.mGet(keys);
      return values.map((value) => (value ? JSON.parse(value) : null));
    } catch (error) {
      console.error("Redis MGET error:", error);
      return keys.map(() => null);
    }
  }

  /**
   * Set multiple key-value pairs
   */
  async mset(
    keyValuePairs: Record<string, any>,
    ttlSeconds?: number
  ): Promise<boolean> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return false;
      }

      const serializedPairs: Record<string, string> = {};
      for (const [key, value] of Object.entries(keyValuePairs)) {
        serializedPairs[key] = JSON.stringify(value);
      }

      await this.client.mSet(serializedPairs);

      // Set TTL for all keys if specified
      if (ttlSeconds) {
        const pipeline = this.client.multi();
        for (const key of Object.keys(keyValuePairs)) {
          pipeline.expire(key, ttlSeconds);
        }
        await pipeline.exec();
      }

      return true;
    } catch (error) {
      console.error("Redis MSET error:", error);
      return false;
    }
  }

  /**
   * Get all keys matching a pattern
   */
  async keys(pattern: string): Promise<string[]> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return [];
      }

      return await this.client.keys(pattern);
    } catch (error) {
      console.error("Redis KEYS error:", error);
      return [];
    }
  }

  /**
   * Flush all data (use with caution!)
   */
  async flushAll(): Promise<boolean> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return false;
      }

      await this.client.flushAll();
      return true;
    } catch (error) {
      console.error("Redis FLUSHALL error:", error);
      return false;
    }
  }

  /**
   * Get Redis info
   */
  async info(): Promise<string | null> {
    try {
      const connected = await this.ensureConnection();
      if (!connected || !this.client) {
        return null;
      }

      return await this.client.info();
    } catch (error) {
      console.error("Redis INFO error:", error);
      return null;
    }
  }

  /**
   * Close the Redis connection
   */
  async close(): Promise<void> {
    try {
      if (this.client) {
        await this.client.quit();
        this.isConnected = false;
      }
    } catch (error) {
      console.error("Redis close error:", error);
    }
  }

  /**
   * Check if Redis is connected
   */
  isRedisConnected(): boolean {
    return this.isConnected;
  }
}

// Create a singleton instance
export const redisService = new RedisService();

// Cache utility functions
export class CacheUtils {
  /**
   * Generate cache key for analytics data
   */
  static generateAnalyticsKey(request: {
    campaignId?: string;
    userId?: string;
    filters: any;
    metrics: string[];
    aggregation?: string;
  }): string {
    const keyParts = [
      "analytics",
      request.campaignId || "all",
      request.userId || "all",
      request.aggregation || "daily",
      JSON.stringify(request.filters),
      request.metrics.join(","),
    ];

    return keyParts.join(":");
  }

  /**
   * Generate cache key for campaign data
   */
  static generateCampaignKey(campaignId: string): string {
    return `campaign:${campaignId}`;
  }

  /**
   * Generate cache key for user data
   */
  static generateUserKey(userId: string): string {
    return `user:${userId}`;
  }

  /**
   * Generate cache key for real-time analytics
   */
  static generateRealtimeKey(campaignId: string): string {
    return `realtime:${campaignId}`;
  }

  /**
   * Generate cache key for reports
   */
  static generateReportKey(reportId: string): string {
    return `report:${reportId}`;
  }

  /**
   * Generate cache key for alerts
   */
  static generateAlertKey(alertId: string): string {
    return `alert:${alertId}`;
  }

  /**
   * Cache analytics data with smart TTL
   */
  static async cacheAnalytics(
    request: any,
    data: any,
    ttlMinutes: number = 5
  ): Promise<boolean> {
    const key = this.generateAnalyticsKey(request);
    return await redisService.set(key, data, ttlMinutes * 60);
  }

  /**
   * Get cached analytics data
   */
  static async getCachedAnalytics(request: any): Promise<any | null> {
    const key = this.generateAnalyticsKey(request);
    return await redisService.get(key);
  }

  /**
   * Cache campaign data
   */
  static async cacheCampaign(
    campaignId: string,
    data: any,
    ttlMinutes: number = 10
  ): Promise<boolean> {
    const key = this.generateCampaignKey(campaignId);
    return await redisService.set(key, data, ttlMinutes * 60);
  }

  /**
   * Get cached campaign data
   */
  static async getCachedCampaign(campaignId: string): Promise<any | null> {
    const key = this.generateCampaignKey(campaignId);
    return await redisService.get(key);
  }

  /**
   * Invalidate cache for a specific pattern
   */
  static async invalidatePattern(pattern: string): Promise<boolean> {
    try {
      const keys = await redisService.keys(pattern);
      if (keys.length === 0) {
        return true;
      }

      const pipeline = redisService.client?.multi();
      if (pipeline) {
        for (const key of keys) {
          pipeline.del(key);
        }
        await pipeline.exec();
      }

      return true;
    } catch (error) {
      console.error("Cache invalidation error:", error);
      return false;
    }
  }

  /**
   * Invalidate analytics cache for a campaign
   */
  static async invalidateAnalyticsCache(campaignId: string): Promise<boolean> {
    const patterns = [`analytics:${campaignId}:*`, `realtime:${campaignId}`];

    for (const pattern of patterns) {
      await this.invalidatePattern(pattern);
    }

    return true;
  }
}
