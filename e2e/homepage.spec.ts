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

import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("should load the homepage successfully", async ({ page }) => {
    await page.goto("/");

    // Check if the page loads without errors
    await expect(page).toHaveTitle(/MarcoPolo/);

    // Check for key elements on the homepage
    await expect(page.locator("h1")).toBeVisible();
  });

  test("should display navigation menu", async ({ page }) => {
    await page.goto("/");

    // Check if navigation is visible
    const nav = page.locator("nav");
    await expect(nav).toBeVisible();

    // Check for common navigation items
    const navLinks = page.locator("nav a");
    await expect(navLinks.first()).toBeVisible();
  });

  test("should be responsive on mobile", async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    // Check if page loads on mobile
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Authentication Flow", () => {
  test("should redirect to sign-in when not authenticated", async ({
    page,
  }) => {
    // Try to access a protected route
    await page.goto("/dashboard");

    // Should redirect to sign-in or show auth form
    await expect(page).toHaveURL(/sign-in|auth/);
  });
});

test.describe("Campaign Management", () => {
  test("should display campaign list", async ({ page }) => {
    // This test assumes user is authenticated
    // In a real scenario, you'd set up authentication first
    await page.goto("/campaigns");

    // Check if campaigns page loads
    await expect(page.locator("h1")).toContainText(/campaign/i);
  });
});

test.describe("Analytics Dashboard", () => {
  test("should load analytics dashboard", async ({ page }) => {
    await page.goto("/analytics");

    // Check if analytics page loads
    await expect(page.locator("h1")).toContainText(/analytics|dashboard/i);
  });
});

test.describe("Data Sources", () => {
  test("should display data sources page", async ({ page }) => {
    await page.goto("/data-sources");

    // Check if data sources page loads
    await expect(page.locator("h1")).toContainText(/data sources/i);
  });
});

test.describe("Performance", () => {
  test("should measure page load performance", async ({ page }) => {
    const startTime = Date.now();
    await page.goto("/");
    const loadTime = Date.now() - startTime;

    // Page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test("should have good accessibility", async ({ page }) => {
    await page.goto("/");

    // Check for basic accessibility features
    const main = page.locator("main");
    await expect(main).toBeVisible();

    // Check for proper heading structure
    const headings = page.locator("h1, h2, h3, h4, h5, h6");
    await expect(headings.first()).toBeVisible();
  });
});
