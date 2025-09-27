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
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AnalyticsService } from "@/lib/analytics-service";
import { AnalyticsRequest, MetricType, ReportType } from "@/types/analytics";

// GET /api/analytics - Get analytics data with filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const campaignId = searchParams.get("campaignId");
    const metrics =
      (searchParams.get("metrics")?.split(",") as MetricType[]) || [];
    const aggregation = searchParams.get("aggregation") || "daily";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const channels = searchParams.get("channels")?.split(",") || [];

    const filters = {
      dateRange:
        startDate && endDate
          ? {
              start: new Date(startDate),
              end: new Date(endDate),
            }
          : undefined,
      channels: channels.length > 0 ? channels : undefined,
    };

    const analyticsRequest: AnalyticsRequest = {
      campaignId: campaignId || undefined,
      userId: session.user.id,
      filters,
      metrics,
      aggregation: aggregation as any,
      includeChannels: true,
      includeCrossChannel: true,
    };

    const analytics = await AnalyticsService.getAnalytics(analyticsRequest);

    return NextResponse.json({ analytics });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}

// POST /api/analytics/metrics - Collect analytics metrics
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { campaignId, metricType, value, channel, metadata } = body;

    if (!campaignId || !metricType || value === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const metric = await AnalyticsService.collectMetric({
      campaignId,
      metricType,
      value,
      channel,
      metadata,
    });

    return NextResponse.json({ metric });
  } catch (error) {
    console.error("Error collecting metric:", error);
    return NextResponse.json(
      { error: "Failed to collect metric" },
      { status: 500 }
    );
  }
}
