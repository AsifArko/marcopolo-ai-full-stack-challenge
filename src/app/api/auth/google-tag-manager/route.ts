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
import { ConnectionData } from "@/types/data-source";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      return NextResponse.json(
        { error: "OAuth error: " + error },
        { status: 400 }
      );
    }

    if (!code) {
      // Redirect to Google OAuth
      const googleAuthUrl = new URL(
        "https://accounts.google.com/o/oauth2/v2/auth"
      );
      googleAuthUrl.searchParams.set(
        "client_id",
        process.env.GOOGLE_CLIENT_ID || ""
      );
      googleAuthUrl.searchParams.set(
        "redirect_uri",
        `${process.env.NEXTAUTH_URL}/api/auth/google-tag-manager`
      );
      googleAuthUrl.searchParams.set("response_type", "code");
      googleAuthUrl.searchParams.set(
        "scope",
        "https://www.googleapis.com/auth/tagmanager.readonly"
      );
      googleAuthUrl.searchParams.set("access_type", "offline");
      googleAuthUrl.searchParams.set("prompt", "consent");
      googleAuthUrl.searchParams.set("state", session.user.id);

      return NextResponse.redirect(googleAuthUrl.toString());
    }

    // Exchange code for access token
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        code,
        grant_type: "authorization_code",
        redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/google-tag-manager`,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange code for token");
    }

    const tokenData = await tokenResponse.json();

    // Get user info and GTM accounts
    const [userResponse, accountsResponse] = await Promise.all([
      fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }),
      fetch("https://www.googleapis.com/tagmanager/v2/accounts", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }),
    ]);

    if (!userResponse.ok || !accountsResponse.ok) {
      throw new Error("Failed to fetch user or account data");
    }

    const [userData, accountsData] = await Promise.all([
      userResponse.json(),
      accountsResponse.json(),
    ]);

    // Create connection data
    const connectionData: ConnectionData = {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
      scope: tokenData.scope?.split(" ") || [],
      gtm: {
        accountId: accountsData.account?.[0]?.accountId || "",
        containerId:
          accountsData.account?.[0]?.container?.[0]?.containerId || "",
        apiKey: process.env.GOOGLE_API_KEY,
      },
    };

    // Create or update connection
    const connection = await DataSourceService.createConnection(
      session.user.id,
      "gtm",
      connectionData
    );

    // Test the connection
    const testResult = await DataSourceService.testConnection(connection.id);

    if (testResult.success) {
      await DataSourceService.updateConnectionStatus(connection.id, "active");
    } else {
      await DataSourceService.updateConnectionStatus(connection.id, "error");
    }

    // Redirect to data sources page
    return NextResponse.redirect(
      `${process.env.NEXTAUTH_URL}/data-sources?connected=gtm&status=${
        testResult.success ? "success" : "error"
      }`
    );
  } catch (error) {
    console.error("GTM OAuth error:", error);
    return NextResponse.redirect(
      `${process.env.NEXTAUTH_URL}/data-sources?error=gtm_auth_failed`
    );
  }
}
