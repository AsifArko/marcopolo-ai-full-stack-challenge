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


// React Query Hooks for Performance Optimization

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AnalyticsResponse,
  AnalyticsRequest,
  AnalyticsReport,
  AnalyticsAlert,
  RealtimeAnalytics,
} from "@/types/analytics";
import { Campaign } from "@/types/campaign";

// Query Keys - Centralized for consistency
export const queryKeys = {
  // Analytics queries
  analytics: (request: AnalyticsRequest) => ["analytics", request] as const,
  analyticsReports: (campaignId?: string, userId?: string) =>
    ["analytics", "reports", campaignId, userId] as const,
  analyticsAlerts: (campaignId?: string, userId?: string) =>
    ["analytics", "alerts", campaignId, userId] as const,
  realtimeAnalytics: (campaignId: string) =>
    ["analytics", "realtime", campaignId] as const,

  // Campaign queries
  campaigns: (userId?: string) => ["campaigns", userId] as const,
  campaign: (id: string) => ["campaigns", id] as const,
  campaignAnalytics: (id: string) => ["campaigns", id, "analytics"] as const,

  // Data source queries
  dataSources: (userId?: string) => ["dataSources", userId] as const,
  dataSource: (id: string) => ["dataSources", id] as const,

  // User queries
  user: (id: string) => ["user", id] as const,
  userProfile: (id: string) => ["user", id, "profile"] as const,
} as const;

// Analytics Hooks
export function useAnalytics(request: AnalyticsRequest) {
  return useQuery({
    queryKey: queryKeys.analytics(request),
    queryFn: async (): Promise<AnalyticsResponse> => {
      const params = new URLSearchParams();

      if (request.campaignId) params.append("campaignId", request.campaignId);
      if (request.userId) params.append("userId", request.userId);
      if (request.metrics.length > 0)
        params.append("metrics", request.metrics.join(","));
      params.append("aggregation", request.aggregation || "daily");

      if (request.filters.dateRange) {
        params.append(
          "startDate",
          request.filters.dateRange.start.toISOString()
        );
        params.append("endDate", request.filters.dateRange.end.toISOString());
      }

      if (request.filters.channels && request.filters.channels.length > 0) {
        params.append("channels", request.filters.channels.join(","));
      }

      const response = await fetch(`/api/analytics?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const data = await response.json();
      return data.analytics;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes for analytics
    gcTime: 5 * 60 * 1000, // 5 minutes cache
  });
}

export function useRealtimeAnalytics(
  campaignId: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: queryKeys.realtimeAnalytics(campaignId),
    queryFn: async (): Promise<RealtimeAnalytics> => {
      const response = await fetch(`/api/analytics/realtime/${campaignId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch real-time analytics");
      }

      const data = await response.json();
      return data.analytics;
    },
    enabled,
    refetchInterval: 5000, // Refetch every 5 seconds
    staleTime: 0, // Always consider stale for real-time data
  });
}

export function useAnalyticsReports(campaignId?: string, userId?: string) {
  return useQuery({
    queryKey: queryKeys.analyticsReports(campaignId, userId),
    queryFn: async (): Promise<AnalyticsReport[]> => {
      const params = new URLSearchParams();
      if (campaignId) params.append("campaignId", campaignId);
      if (userId) params.append("userId", userId);

      const response = await fetch(
        `/api/analytics/reports?${params.toString()}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch analytics reports");
      }

      const data = await response.json();
      return data.reports;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAnalyticsAlerts(campaignId?: string, userId?: string) {
  return useQuery({
    queryKey: queryKeys.analyticsAlerts(campaignId, userId),
    queryFn: async (): Promise<AnalyticsAlert[]> => {
      const params = new URLSearchParams();
      if (campaignId) params.append("campaignId", campaignId);
      if (userId) params.append("userId", userId);

      const response = await fetch(
        `/api/analytics/alerts?${params.toString()}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch analytics alerts");
      }

      const data = await response.json();
      return data.alerts;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Campaign Hooks
export function useCampaigns(userId?: string) {
  return useQuery({
    queryKey: queryKeys.campaigns(userId),
    queryFn: async (): Promise<Campaign[]> => {
      const params = new URLSearchParams();
      if (userId) params.append("userId", userId);

      const response = await fetch(`/api/campaigns?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch campaigns");
      }

      const data = await response.json();
      return data.campaigns;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCampaign(id: string) {
  return useQuery({
    queryKey: queryKeys.campaign(id),
    queryFn: async (): Promise<Campaign> => {
      const response = await fetch(`/api/campaigns/${id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch campaign");
      }

      const data = await response.json();
      return data.campaign;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCampaignAnalytics(id: string) {
  return useQuery({
    queryKey: queryKeys.campaignAnalytics(id),
    queryFn: async () => {
      const response = await fetch(`/api/campaigns/${id}/analytics`);
      if (!response.ok) {
        throw new Error("Failed to fetch campaign analytics");
      }

      const data = await response.json();
      return data.analytics;
    },
    enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Mutation Hooks
export function useCreateAnalyticsAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (alertData: {
      campaignId?: string;
      name: string;
      description?: string;
      metric: string;
      condition: string;
      threshold: number;
    }) => {
      const response = await fetch("/api/analytics/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(alertData),
      });

      if (!response.ok) {
        throw new Error("Failed to create alert");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate alerts queries to refetch
      queryClient.invalidateQueries({ queryKey: ["analytics", "alerts"] });
    },
  });
}

export function useUpdateAnalyticsAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updateData
    }: {
      id: string;
      [key: string]: any;
    }) => {
      const response = await fetch(`/api/analytics/alerts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error("Failed to update alert");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analytics", "alerts"] });
    },
  });
}

export function useDeleteAnalyticsAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/analytics/alerts/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete alert");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analytics", "alerts"] });
    },
  });
}

export function useGenerateAnalyticsReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reportData: {
      campaignAnalyticsId: string;
      reportType: string;
      title: string;
      description?: string;
      filters?: any;
    }) => {
      const response = await fetch("/api/analytics/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      });

      if (!response.ok) {
        throw new Error("Failed to generate report");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analytics", "reports"] });
    },
  });
}

export function useCollectAnalyticsMetric() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (metricData: {
      campaignId: string;
      metricType: string;
      value: number;
      channel?: string;
      metadata?: Record<string, any>;
    }) => {
      const response = await fetch("/api/analytics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metricData),
      });

      if (!response.ok) {
        throw new Error("Failed to collect metric");
      }

      return response.json();
    },
    onSuccess: (_, variables) => {
      // Invalidate analytics queries for the specific campaign
      queryClient.invalidateQueries({
        queryKey: ["analytics"],
        predicate: (query) => {
          const queryKey = query.queryKey;
          return (
            queryKey.includes("analytics") &&
            (queryKey.includes(variables.campaignId) ||
              queryKey.includes("realtime"))
          );
        },
      });
    },
  });
}

// Prefetching utilities
export function usePrefetchAnalytics() {
  const queryClient = useQueryClient();

  return {
    prefetchAnalytics: (request: AnalyticsRequest) => {
      queryClient.prefetchQuery({
        queryKey: queryKeys.analytics(request),
        queryFn: async () => {
          // Same queryFn as useAnalytics
          const params = new URLSearchParams();

          if (request.campaignId)
            params.append("campaignId", request.campaignId);
          if (request.userId) params.append("userId", request.userId);
          if (request.metrics.length > 0)
            params.append("metrics", request.metrics.join(","));
          params.append("aggregation", request.aggregation || "daily");

          if (request.filters.dateRange) {
            params.append(
              "startDate",
              request.filters.dateRange.start.toISOString()
            );
            params.append(
              "endDate",
              request.filters.dateRange.end.toISOString()
            );
          }

          if (request.filters.channels && request.filters.channels.length > 0) {
            params.append("channels", request.filters.channels.join(","));
          }

          const response = await fetch(`/api/analytics?${params.toString()}`);
          if (!response.ok) {
            throw new Error("Failed to fetch analytics");
          }

          const data = await response.json();
          return data.analytics;
        },
        staleTime: 2 * 60 * 1000,
      });
    },

    prefetchCampaigns: (userId?: string) => {
      queryClient.prefetchQuery({
        queryKey: queryKeys.campaigns(userId),
        queryFn: async () => {
          const params = new URLSearchParams();
          if (userId) params.append("userId", userId);

          const response = await fetch(`/api/campaigns?${params.toString()}`);
          if (!response.ok) {
            throw new Error("Failed to fetch campaigns");
          }

          const data = await response.json();
          return data.campaigns;
        },
        staleTime: 5 * 60 * 1000,
      });
    },
  };
}
