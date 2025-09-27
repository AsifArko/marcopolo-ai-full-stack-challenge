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


// Code Splitting Utilities and Lazy Components

import dynamic from "next/dynamic";
import { ComponentType } from "react";

// Loading components for better UX
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-32">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    <span className="ml-2">Loading...</span>
  </div>
);

const LoadingCard = () => (
  <div className="animate-pulse">
    <div className="bg-gray-200 rounded-lg h-64"></div>
  </div>
);

const LoadingChart = () => (
  <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
      <p className="text-gray-500">Loading chart...</p>
    </div>
  </div>
);

// Analytics Components - Lazy Loaded
export const LazyAnalyticsDashboard = dynamic(
  () =>
    import("@/components/analytics/analytics-dashboard").then((mod) => ({
      default: mod.AnalyticsDashboard,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyPerformanceReports = dynamic(
  () =>
    import("@/components/analytics/performance-reports").then((mod) => ({
      default: mod.PerformanceReports,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyAnalyticsFilters = dynamic(
  () =>
    import("@/components/analytics/analytics-filters").then((mod) => ({
      default: mod.AnalyticsFilters,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyAnalyticsAlerts = dynamic(
  () =>
    import("@/components/analytics/analytics-filters").then((mod) => ({
      default: mod.AnalyticsAlerts,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// Chart Components - Lazy Loaded
export const LazyChartFactory = dynamic(
  () =>
    import("@/components/analytics/chart-components").then((mod) => ({
      default: mod.ChartFactory,
    })),
  {
    loading: () => <LoadingChart />,
    ssr: false,
  }
);

export const LazyLineChart = dynamic(
  () =>
    import("@/components/analytics/chart-components").then((mod) => ({
      default: mod.LineChartComponent,
    })),
  {
    loading: () => <LoadingChart />,
    ssr: false,
  }
);

export const LazyBarChart = dynamic(
  () =>
    import("@/components/analytics/chart-components").then((mod) => ({
      default: mod.BarChartComponent,
    })),
  {
    loading: () => <LoadingChart />,
    ssr: false,
  }
);

export const LazyPieChart = dynamic(
  () =>
    import("@/components/analytics/chart-components").then((mod) => ({
      default: mod.PieChartComponent,
    })),
  {
    loading: () => <LoadingChart />,
    ssr: false,
  }
);

// Campaign Components - Lazy Loaded
export const LazyCampaignEditor = dynamic(
  () =>
    import("@/components/campaign/campaign-editor").then((mod) => ({
      default: mod.CampaignEditor,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyCampaignGenerator = dynamic(
  () =>
    import("@/components/campaign/campaign-generator").then((mod) => ({
      default: mod.CampaignGenerator,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyCampaignPreview = dynamic(
  () =>
    import("@/components/campaign/campaign-preview").then((mod) => ({
      default: mod.CampaignPreview,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// Multi-Channel Components - Lazy Loaded
export const LazyMultiChannelCampaignBuilder = dynamic(
  () =>
    import("@/components/multi-channel/multi-channel-campaign-builder").then(
      (mod) => ({ default: mod.MultiChannelCampaignBuilder })
    ),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyChannelConfiguration = dynamic(
  () =>
    import("@/components/multi-channel/channel-configuration").then((mod) => ({
      default: mod.ChannelConfiguration,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyChannelSelector = dynamic(
  () =>
    import("@/components/multi-channel/channel-selector").then((mod) => ({
      default: mod.ChannelSelector,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// Streaming Components - Lazy Loaded
export const LazyStreamingChat = dynamic(
  () =>
    import("@/components/streaming/streaming-chat").then((mod) => ({
      default: mod.StreamingChat,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyStreamingAnalytics = dynamic(
  () =>
    import("@/components/streaming/streaming-analytics").then((mod) => ({
      default: mod.StreamingAnalytics,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyStreamingCampaignGenerator = dynamic(
  () =>
    import("@/components/streaming/streaming-campaign-generator").then(
      (mod) => ({ default: mod.StreamingCampaignGenerator })
    ),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// Data Source Components - Lazy Loaded
export const LazyDataSourceCard = dynamic(
  () =>
    import("@/components/data-sources/data-source-card").then((mod) => ({
      default: mod.DataSourceCard,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyConnectionManagementDialog = dynamic(
  () =>
    import("@/components/data-sources/connection-management-dialog").then(
      (mod) => ({ default: mod.ConnectionManagementDialog })
    ),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// Chat Components - Lazy Loaded
export const LazyChatArea = dynamic(
  () =>
    import("@/components/chat/chat-area").then((mod) => ({
      default: mod.ChatArea,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

export const LazyMessageList = dynamic(
  () =>
    import("@/components/chat/message-list").then((mod) => ({
      default: mod.MessageList,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// AI Components - Lazy Loaded
export const LazyAIConfiguration = dynamic(
  () =>
    import("@/components/ai/ai-configuration").then((mod) => ({
      default: mod.AIConfiguration,
    })),
  {
    loading: () => <LoadingCard />,
    ssr: false,
  }
);

// Utility function to create lazy components with custom loading
export function createLazyComponent<T = any>(
  importFunc: () => Promise<{ default: ComponentType<T> }>,
  loadingComponent?: ComponentType,
  options?: {
    ssr?: boolean;
    loading?: ComponentType;
  }
) {
  return dynamic(importFunc, {
    loading: loadingComponent || LoadingSpinner,
    ssr: options?.ssr ?? false,
    ...options,
  });
}

// Route-based code splitting
export const LazyAnalyticsPage = dynamic(() => import("@/app/analytics/page"), {
  loading: () => <LoadingSpinner />,
  ssr: false,
});

export const LazyCampaignsPage = dynamic(() => import("@/app/campaigns/page"), {
  loading: () => <LoadingSpinner />,
  ssr: false,
});

export const LazyDataSourcesPage = dynamic(
  () => import("@/app/data-sources/page"),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export const LazyMultiChannelPage = dynamic(
  () => import("@/app/multi-channel-campaigns/page"),
  {
    loading: () => <LoadingSpinner />,
    ssr: false,
  }
);

export const LazyChatPage = dynamic(() => import("@/app/chat/page"), {
  loading: () => <LoadingSpinner />,
  ssr: false,
});

// Export all loading components for reuse
export { LoadingSpinner, LoadingCard, LoadingChart };
