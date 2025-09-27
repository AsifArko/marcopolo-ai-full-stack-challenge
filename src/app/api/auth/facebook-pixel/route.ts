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
      // Redirect to Facebook OAuth
      const facebookAuthUrl = new URL(
        "https://www.facebook.com/v18.0/dialog/oauth"
      );
      facebookAuthUrl.searchParams.set(
        "client_id",
        process.env.FACEBOOK_APP_ID || ""
      );
      facebookAuthUrl.searchParams.set(
        "redirect_uri",
        `${process.env.NEXTAUTH_URL}/api/auth/facebook-pixel`
      );
      facebookAuthUrl.searchParams.set("response_type", "code");
      facebookAuthUrl.searchParams.set("scope", "ads_read,ads_management");
      facebookAuthUrl.searchParams.set("state", session.user.id);

      return NextResponse.redirect(facebookAuthUrl.toString());
    }

    // Exchange code for access token
    const tokenResponse = await fetch(
      "https://graph.facebook.com/v18.0/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: process.env.FACEBOOK_APP_ID || "",
          client_secret: process.env.FACEBOOK_APP_SECRET || "",
          code,
          redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/facebook-pixel`,
        }),
      }
    );

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange code for token");
    }

    const tokenData = await tokenResponse.json();

    // Get user info and ad accounts
    const [userResponse, accountsResponse] = await Promise.all([
      fetch(
        `https://graph.facebook.com/v18.0/me?access_token=${tokenData.access_token}`
      ),
      fetch(
        `https://graph.facebook.com/v18.0/me/adaccounts?access_token=${tokenData.access_token}`
      ),
    ]);

    if (!userResponse.ok || !accountsResponse.ok) {
      throw new Error("Failed to fetch user or account data");
    }

    const [userData, accountsData] = await Promise.all([
      userResponse.json(),
      accountsResponse.json(),
    ]);

    // Get pixels for the first ad account
    let pixelData = null;
    if (accountsData.data && accountsData.data.length > 0) {
      const adAccountId = accountsData.data[0].id;
      const pixelsResponse = await fetch(
        `https://graph.facebook.com/v18.0/${adAccountId}/pixels?access_token=${tokenData.access_token}`
      );

      if (pixelsResponse.ok) {
        pixelData = await pixelsResponse.json();
      }
    }

    // Create connection data
    const connectionData: ConnectionData = {
      accessToken: tokenData.access_token,
      expiresAt: new Date(Date.now() + (tokenData.expires_in || 3600) * 1000),
      scope: ["ads_read", "ads_management"],
      facebook: {
        pixelId: pixelData?.data?.[0]?.id || "",
        adAccountId: accountsData.data?.[0]?.id || "",
        appId: process.env.FACEBOOK_APP_ID,
        appSecret: process.env.FACEBOOK_APP_SECRET,
      },
    };

    // Create or update connection
    const connection = await DataSourceService.createConnection(
      session.user.id,
      "facebook",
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
      `${process.env.NEXTAUTH_URL}/data-sources?connected=facebook&status=${
        testResult.success ? "success" : "error"
      }`
    );
  } catch (error) {
    console.error("Facebook OAuth error:", error);
    return NextResponse.redirect(
      `${process.env.NEXTAUTH_URL}/data-sources?error=facebook_auth_failed`
    );
  }
}
