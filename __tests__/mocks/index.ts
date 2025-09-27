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

// Mock implementations for testing

// Mock NextAuth session
export const mockSession = {
  user: {
    id: "user-123",
    email: "test@example.com",
    name: "Test User",
    image: "https://example.com/avatar.jpg",
  },
  expires: "2024-12-31T23:59:59.999Z",
};

// Mock NextAuth session (unauthenticated)
export const mockUnauthenticatedSession = null;

// Mock NextAuth getServerSession
export const mockGetServerSession = jest.fn();

// Mock AnalyticsService
export const mockAnalyticsService = {
  getAnalytics: jest.fn(),
  collectMetric: jest.fn(),
  getRealtimeAnalytics: jest.fn(),
  exportAnalytics: jest.fn(),
  generateReport: jest.fn(),
};

// Mock CampaignService
export const mockCampaignService = {
  createCampaign: jest.fn(),
  updateCampaign: jest.fn(),
  deleteCampaign: jest.fn(),
  getCampaign: jest.fn(),
  getCampaigns: jest.fn(),
  generateCampaign: jest.fn(),
  validateCampaign: jest.fn(),
};

// Mock DataSourceService
export const mockDataSourceService = {
  createDataSource: jest.fn(),
  updateDataSource: jest.fn(),
  deleteDataSource: jest.fn(),
  getDataSource: jest.fn(),
  getDataSources: jest.fn(),
  testConnection: jest.fn(),
  syncData: jest.fn(),
};

// Mock AIService
export const mockAIService = {
  generateChatResponse: jest.fn(),
  generateCampaign: jest.fn(),
  analyzeData: jest.fn(),
  optimizeCampaign: jest.fn(),
};

// Mock RedisService
export const mockRedisService = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn(),
  expire: jest.fn(),
};

// Mock PerformanceMonitor
export const mockPerformanceMonitor = {
  recordMetric: jest.fn(),
  getMetrics: jest.fn(),
  getPerformanceReport: jest.fn(),
  checkThresholds: jest.fn(),
};

// Mock SocketServer
export const mockSocketServer = {
  emit: jest.fn(),
  on: jest.fn(),
  off: jest.fn(),
};

// Mock Prisma Client
export const mockPrismaClient = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  campaign: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  analyticsMetric: {
    findMany: jest.fn(),
    create: jest.fn(),
    aggregate: jest.fn(),
  },
  dataSource: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  chatMessage: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  performanceMetric: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  performanceAlert: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
};

// Mock Next.js router
export const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  forward: jest.fn(),
  refresh: jest.fn(),
  prefetch: jest.fn(),
};

// Mock Next.js useRouter hook
export const mockUseRouter = () => mockRouter;

// Mock Next.js useSearchParams hook
export const mockUseSearchParams = () => ({
  get: jest.fn(),
  getAll: jest.fn(),
  has: jest.fn(),
  keys: jest.fn(),
  values: jest.fn(),
  entries: jest.fn(),
  forEach: jest.fn(),
  toString: jest.fn(),
});

// Mock Next.js usePathname hook
export const mockUsePathname = () => "/test-path";

// Mock React Query hooks
export const mockUseQuery = jest.fn();
export const mockUseMutation = jest.fn();
export const mockUseQueryClient = jest.fn();

// Mock fetch
export const mockFetch = jest.fn();

// Mock console methods
export const mockConsole = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
};

// Setup function to configure all mocks
export const setupMocks = () => {
  // Mock NextAuth
  jest.mock("next-auth", () => ({
    getServerSession: mockGetServerSession,
  }));

  // Mock services
  jest.mock("@/lib/analytics-service", () => ({
    AnalyticsService: mockAnalyticsService,
  }));

  jest.mock("@/lib/campaign-service", () => ({
    CampaignService: mockCampaignService,
  }));

  jest.mock("@/lib/data-source-service", () => ({
    DataSourceService: mockDataSourceService,
  }));

  jest.mock("@/lib/ai-service", () => ({
    AIService: mockAIService,
  }));

  jest.mock("@/lib/redis-service", () => ({
    RedisService: mockRedisService,
  }));

  jest.mock("@/lib/performance-monitor", () => ({
    PerformanceMonitor: mockPerformanceMonitor,
  }));

  // Mock Prisma
  jest.mock("@/lib/db", () => ({
    prisma: mockPrismaClient,
  }));

  // Mock Next.js
  jest.mock("next/navigation", () => ({
    useRouter: mockUseRouter,
    useSearchParams: mockUseSearchParams,
    usePathname: mockUsePathname,
  }));

  // Mock React Query
  jest.mock("@tanstack/react-query", () => ({
    useQuery: mockUseQuery,
    useMutation: mockUseMutation,
    useQueryClient: mockUseQueryClient,
  }));

  // Mock fetch
  global.fetch = mockFetch;

  // Mock console
  global.console = mockConsole as any;
};

// Cleanup function to reset all mocks
export const cleanupMocks = () => {
  jest.clearAllMocks();
  jest.resetAllMocks();
};
