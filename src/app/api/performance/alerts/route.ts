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


// Performance Alerts API Endpoints

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PerformanceAlertSystem } from "@/lib/performance-alerts";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const alertSystem = PerformanceAlertSystem.getInstance();
    const alerts = await alertSystem.getUserAlerts(session.user.id);

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error("Get performance alerts error:", error);
    return NextResponse.json(
      { error: "Failed to fetch performance alerts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, metric, condition, threshold } = body;

    if (!name || !metric || !condition || threshold === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const alertSystem = PerformanceAlertSystem.getInstance();
    const alert = await alertSystem.createAlert({
      userId: session.user.id,
      name,
      description,
      metric,
      condition,
      threshold,
    });

    return NextResponse.json({ alert });
  } catch (error) {
    console.error("Create performance alert error:", error);
    return NextResponse.json(
      { error: "Failed to create performance alert" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Alert ID is required" },
        { status: 400 }
      );
    }

    const alertSystem = PerformanceAlertSystem.getInstance();
    const alert = await alertSystem.updateAlert(id, updateData);

    return NextResponse.json({ alert });
  } catch (error) {
    console.error("Update performance alert error:", error);
    return NextResponse.json(
      { error: "Failed to update performance alert" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Alert ID is required" },
        { status: 400 }
      );
    }

    const alertSystem = PerformanceAlertSystem.getInstance();
    await alertSystem.deleteAlert(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete performance alert error:", error);
    return NextResponse.json(
      { error: "Failed to delete performance alert" },
      { status: 500 }
    );
  }
}
