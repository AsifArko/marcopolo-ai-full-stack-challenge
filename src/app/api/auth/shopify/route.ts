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
    const shop = searchParams.get("shop");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      return NextResponse.json(
        { error: "OAuth error: " + error },
        { status: 400 }
      );
    }

    if (!code || !shop) {
      // Redirect to Shopify OAuth
      const shopifyAuthUrl = new URL(
        `https://${shop || "your-shop"}.myshopify.com/admin/oauth/authorize`
      );
      shopifyAuthUrl.searchParams.set(
        "client_id",
        process.env.SHOPIFY_API_KEY || ""
      );
      shopifyAuthUrl.searchParams.set(
        "redirect_uri",
        `${process.env.NEXTAUTH_URL}/api/auth/shopify`
      );
      shopifyAuthUrl.searchParams.set("response_type", "code");
      shopifyAuthUrl.searchParams.set(
        "scope",
        "read_products,read_orders,read_customers"
      );
      shopifyAuthUrl.searchParams.set("state", session.user.id);

      return NextResponse.redirect(shopifyAuthUrl.toString());
    }

    // Exchange code for access token
    const tokenResponse = await fetch(
      `https://${shop}/admin/oauth/access_token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.SHOPIFY_API_KEY || "",
          client_secret: process.env.SHOPIFY_API_SECRET || "",
          code,
        }),
      }
    );

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange code for token");
    }

    const tokenData = await tokenResponse.json();

    // Get shop info
    const shopResponse = await fetch(
      `https://${shop}/admin/api/2023-10/shop.json`,
      {
        headers: {
          "X-Shopify-Access-Token": tokenData.access_token,
        },
      }
    );

    if (!shopResponse.ok) {
      throw new Error("Failed to fetch shop data");
    }

    const shopData = await shopResponse.json();

    // Create connection data
    const connectionData: ConnectionData = {
      accessToken: tokenData.access_token,
      scope: tokenData.scope?.split(",") || [],
      shopify: {
        shopDomain: shop,
        apiKey: process.env.SHOPIFY_API_KEY,
        apiSecret: process.env.SHOPIFY_API_SECRET,
        accessScopes: tokenData.scope?.split(",") || [],
      },
    };

    // Create or update connection
    const connection = await DataSourceService.createConnection(
      session.user.id,
      "shopify",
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
      `${process.env.NEXTAUTH_URL}/data-sources?connected=shopify&status=${
        testResult.success ? "success" : "error"
      }`
    );
  } catch (error) {
    console.error("Shopify OAuth error:", error);
    return NextResponse.redirect(
      `${process.env.NEXTAUTH_URL}/data-sources?error=shopify_auth_failed`
    );
  }
}
