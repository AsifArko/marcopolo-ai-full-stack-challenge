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
import { DataSourceService } from "@/lib/data-source-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const connection = await DataSourceService.getConnection(id);

    if (!connection) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    if (connection.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ connection });
  } catch (error) {
    console.error("Error fetching connection:", error);
    return NextResponse.json(
      { error: "Failed to fetch connection" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const connection = await DataSourceService.getConnection(id);

    if (!connection) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    if (connection.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { status, connectionData } = body;

    const updatedConnection = await DataSourceService.updateConnectionStatus(
      id,
      status,
      connectionData
    );

    return NextResponse.json({ connection: updatedConnection });
  } catch (error) {
    console.error("Error updating connection:", error);
    return NextResponse.json(
      { error: "Failed to update connection" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const connection = await DataSourceService.getConnection(id);

    if (!connection) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    if (connection.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await DataSourceService.deleteConnection(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting connection:", error);
    return NextResponse.json(
      { error: "Failed to delete connection" },
      { status: 500 }
    );
  }
}
