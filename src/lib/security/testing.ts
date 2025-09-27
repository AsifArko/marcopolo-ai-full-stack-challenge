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
import {
  SecurityMonitoringService,
  SecurityEventType,
  SecuritySeverity,
} from "./monitoring";
import { VulnerabilityScanner } from "./audit";
import { validateSecurity } from "../validations/utils";

// Security testing utilities
export class SecurityTestingUtils {
  private monitoringService: SecurityMonitoringService;
  private vulnerabilityScanner: VulnerabilityScanner;

  constructor() {
    this.monitoringService = new SecurityMonitoringService();
    this.vulnerabilityScanner = new VulnerabilityScanner();
  }

  // Test SQL injection vulnerabilities
  async testSQLInjection(
    baseUrl: string,
    endpoints: string[]
  ): Promise<
    {
      endpoint: string;
      vulnerable: boolean;
      payloads: string[];
    }[]
  > {
    const sqlPayloads = [
      "' OR '1'='1",
      "'; DROP TABLE users; --",
      "' UNION SELECT * FROM users --",
      "1' OR 1=1 --",
      "admin'--",
      "' OR 1=1#",
      "' OR 'x'='x",
      "') OR ('1'='1",
    ];

    const results = [];

    for (const endpoint of endpoints) {
      const vulnerable = await this.testEndpointWithPayloads(
        `${baseUrl}${endpoint}`,
        sqlPayloads,
        "sql"
      );

      results.push({
        endpoint,
        vulnerable: vulnerable.length > 0,
        payloads: vulnerable,
      });
    }

    return results;
  }

  // Test XSS vulnerabilities
  async testXSS(
    baseUrl: string,
    endpoints: string[]
  ): Promise<
    {
      endpoint: string;
      vulnerable: boolean;
      payloads: string[];
    }[]
  > {
    const xssPayloads = [
      "<script>alert('XSS')</script>",
      "<img src=x onerror=alert('XSS')>",
      "<svg onload=alert('XSS')>",
      "javascript:alert('XSS')",
      "<iframe src=javascript:alert('XSS')>",
      "<body onload=alert('XSS')>",
      "<input onfocus=alert('XSS') autofocus>",
      "<select onfocus=alert('XSS') autofocus>",
    ];

    const results = [];

    for (const endpoint of endpoints) {
      const vulnerable = await this.testEndpointWithPayloads(
        `${baseUrl}${endpoint}`,
        xssPayloads,
        "xss"
      );

      results.push({
        endpoint,
        vulnerable: vulnerable.length > 0,
        payloads: vulnerable,
      });
    }

    return results;
  }

  // Test CSRF vulnerabilities
  async testCSRF(
    baseUrl: string,
    endpoints: string[]
  ): Promise<
    {
      endpoint: string;
      vulnerable: boolean;
      reason?: string;
    }[]
  > {
    const results = [];

    for (const endpoint of endpoints) {
      try {
        // Test if endpoint accepts requests without proper CSRF tokens
        const response = await fetch(`${baseUrl}${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: "https://evil.com",
            Referer: "https://evil.com",
          },
          body: JSON.stringify({ test: "csrf" }),
        });

        const vulnerable = response.ok && response.status !== 403;

        results.push({
          endpoint,
          vulnerable,
          reason: vulnerable
            ? "Accepts cross-origin requests without CSRF protection"
            : undefined,
        });
      } catch (error) {
        results.push({
          endpoint,
          vulnerable: false,
          reason: `Error testing endpoint: ${error}`,
        });
      }
    }

    return results;
  }

  // Test authentication bypass
  async testAuthBypass(
    baseUrl: string,
    protectedEndpoints: string[]
  ): Promise<
    {
      endpoint: string;
      bypassed: boolean;
      method: string;
    }[]
  > {
    const results = [];

    for (const endpoint of protectedEndpoints) {
      try {
        // Test without authentication
        const response = await fetch(`${baseUrl}${endpoint}`, {
          method: "GET",
          headers: {
            "User-Agent": "Security Test",
          },
        });

        const bypassed =
          response.ok && response.status !== 401 && response.status !== 403;

        results.push({
          endpoint,
          bypassed,
          method: "No Authentication",
        });

        // Test with invalid token
        const invalidTokenResponse = await fetch(`${baseUrl}${endpoint}`, {
          method: "GET",
          headers: {
            Authorization: "Bearer invalid-token",
            "User-Agent": "Security Test",
          },
        });

        const invalidTokenBypassed =
          invalidTokenResponse.ok &&
          invalidTokenResponse.status !== 401 &&
          invalidTokenResponse.status !== 403;

        if (invalidTokenBypassed) {
          results.push({
            endpoint,
            bypassed: true,
            method: "Invalid Token",
          });
        }
      } catch (error) {
        results.push({
          endpoint,
          bypassed: false,
          method: `Error: ${error}`,
        });
      }
    }

    return results;
  }

  // Test rate limiting
  async testRateLimiting(
    baseUrl: string,
    endpoint: string,
    limit: number = 100
  ): Promise<{
    rateLimited: boolean;
    limitReached: number;
    responseTimes: number[];
  }> {
    const responseTimes: number[] = [];
    let rateLimited = false;
    let limitReached = 0;

    for (let i = 0; i < limit + 10; i++) {
      const startTime = Date.now();

      try {
        const response = await fetch(`${baseUrl}${endpoint}`, {
          method: "GET",
          headers: {
            "User-Agent": "Rate Limit Test",
          },
        });

        const endTime = Date.now();
        responseTimes.push(endTime - startTime);

        if (response.status === 429) {
          rateLimited = true;
          limitReached = i + 1;
          break;
        }

        // Check for rate limit headers
        const remaining = response.headers.get("X-RateLimit-Remaining");
        if (remaining === "0") {
          rateLimited = true;
          limitReached = i + 1;
          break;
        }
      } catch (error) {
        console.error(`Request ${i + 1} failed:`, error);
      }

      // Small delay between requests
      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return {
      rateLimited,
      limitReached,
      responseTimes,
    };
  }

  // Test security headers
  async testSecurityHeaders(
    baseUrl: string,
    endpoints: string[]
  ): Promise<
    {
      endpoint: string;
      headers: Record<string, string>;
      score: number;
      missing: string[];
    }[]
  > {
    const requiredHeaders = [
      "X-Content-Type-Options",
      "X-Frame-Options",
      "X-XSS-Protection",
    ];

    const recommendedHeaders = [
      "Content-Security-Policy",
      "Strict-Transport-Security",
      "Referrer-Policy",
      "Permissions-Policy",
    ];

    const results = [];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${baseUrl}${endpoint}`, {
          method: "HEAD",
          headers: {
            "User-Agent": "Security Headers Test",
          },
        });

        const headers: Record<string, string> = {};
        response.headers.forEach((value, key) => {
          headers[key] = value;
        });

        const missingRequired = requiredHeaders.filter(
          (header) => !headers[header]
        );
        const missingRecommended = recommendedHeaders.filter(
          (header) => !headers[header]
        );

        const score = Math.round(
          ((requiredHeaders.length - missingRequired.length) /
            requiredHeaders.length) *
            100
        );

        results.push({
          endpoint,
          headers,
          score,
          missing: [...missingRequired, ...missingRecommended],
        });
      } catch (error) {
        results.push({
          endpoint,
          headers: {},
          score: 0,
          missing: [...requiredHeaders, ...recommendedHeaders],
        });
      }
    }

    return results;
  }

  // Test file upload security
  async testFileUpload(
    baseUrl: string,
    uploadEndpoint: string
  ): Promise<{
    maliciousFiles: Array<{
      filename: string;
      content: string;
      accepted: boolean;
      reason?: string;
    }>;
  }> {
    const maliciousFiles = [
      {
        filename: "malicious.php",
        content: '<?php system($_GET["cmd"]); ?>',
        type: "application/x-httpd-php",
      },
      {
        filename: "malicious.jsp",
        content:
          '<% Runtime.getRuntime().exec(request.getParameter("cmd")); %>',
        type: "application/x-jsp",
      },
      {
        filename: "malicious.exe",
        content: "MZ\x90\x00\x03\x00\x00\x00",
        type: "application/x-msdownload",
      },
      {
        filename: "malicious.js",
        content: 'alert("XSS");',
        type: "application/javascript",
      },
      {
        filename: "malicious.html",
        content: '<script>alert("XSS")</script>',
        type: "text/html",
      },
    ];

    const results = [];

    for (const file of maliciousFiles) {
      try {
        const formData = new FormData();
        const blob = new Blob([file.content], { type: file.type });
        formData.append("file", blob, file.filename);

        const response = await fetch(`${baseUrl}${uploadEndpoint}`, {
          method: "POST",
          body: formData,
          headers: {
            "User-Agent": "File Upload Security Test",
          },
        });

        results.push({
          filename: file.filename,
          content: file.content,
          accepted: response.ok,
          reason: response.ok
            ? "File was accepted (potential vulnerability)"
            : "File was rejected",
        });
      } catch (error) {
        results.push({
          filename: file.filename,
          content: file.content,
          accepted: false,
          reason: `Error: ${error}`,
        });
      }
    }

    return { maliciousFiles: results };
  }

  // Helper method to test endpoint with payloads
  private async testEndpointWithPayloads(
    url: string,
    payloads: string[],
    type: "sql" | "xss"
  ): Promise<string[]> {
    const vulnerablePayloads: string[] = [];

    for (const payload of payloads) {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": "Security Test",
          },
          body: JSON.stringify({
            test: payload,
            input: payload,
            query: payload,
          }),
        });

        const responseText = await response.text();

        // Check for signs of vulnerability
        if (type === "sql") {
          if (this.detectSQLInjectionResponse(responseText)) {
            vulnerablePayloads.push(payload);
          }
        } else if (type === "xss") {
          if (this.detectXSSResponse(responseText, payload)) {
            vulnerablePayloads.push(payload);
          }
        }
      } catch (error) {
        // Ignore errors for testing purposes
      }
    }

    return vulnerablePayloads;
  }

  private detectSQLInjectionResponse(responseText: string): boolean {
    const sqlErrorPatterns = [
      /mysql_fetch_array\(\)/i,
      /ORA-\d+/i,
      /Microsoft.*ODBC.*SQL Server/i,
      /SQLServer JDBC Driver/i,
      /PostgreSQL.*ERROR/i,
      /Warning.*mysql_.*\(\)/i,
      /valid MySQL result/i,
      /MySqlClient\./i,
    ];

    return sqlErrorPatterns.some((pattern) => pattern.test(responseText));
  }

  private detectXSSResponse(responseText: string, payload: string): boolean {
    // Check if the payload appears unescaped in the response
    const escapedPayload = payload
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;");

    return (
      responseText.includes(payload) && !responseText.includes(escapedPayload)
    );
  }

  // Generate security test report
  generateSecurityTestReport(testResults: {
    sqlInjection?: any[];
    xss?: any[];
    csrf?: any[];
    authBypass?: any[];
    rateLimiting?: any;
    securityHeaders?: any[];
    fileUpload?: any;
  }): string {
    const report = `
# Security Test Report
Generated: ${new Date().toISOString()}

## SQL Injection Tests
${
  testResults.sqlInjection
    ?.map(
      (result) =>
        `- ${result.endpoint}: ${result.vulnerable ? "VULNERABLE" : "SECURE"} ${
          result.vulnerable ? `(${result.payloads.length} payloads)` : ""
        }`
    )
    .join("\n") || "No SQL injection tests performed"
}

## XSS Tests
${
  testResults.xss
    ?.map(
      (result) =>
        `- ${result.endpoint}: ${result.vulnerable ? "VULNERABLE" : "SECURE"} ${
          result.vulnerable ? `(${result.payloads.length} payloads)` : ""
        }`
    )
    .join("\n") || "No XSS tests performed"
}

## CSRF Tests
${
  testResults.csrf
    ?.map(
      (result) =>
        `- ${result.endpoint}: ${result.vulnerable ? "VULNERABLE" : "SECURE"} ${
          result.reason ? `(${result.reason})` : ""
        }`
    )
    .join("\n") || "No CSRF tests performed"
}

## Authentication Bypass Tests
${
  testResults.authBypass
    ?.map(
      (result) =>
        `- ${result.endpoint}: ${result.bypassed ? "BYPASSED" : "SECURE"} (${
          result.method
        })`
    )
    .join("\n") || "No authentication bypass tests performed"
}

## Rate Limiting Tests
${
  testResults.rateLimiting
    ? `- Rate limiting: ${
        testResults.rateLimiting.rateLimited ? "ACTIVE" : "NOT ACTIVE"
      }
- Limit reached at: ${testResults.rateLimiting.limitReached} requests
- Average response time: ${Math.round(
        testResults.rateLimiting.responseTimes.reduce((a, b) => a + b, 0) /
          testResults.rateLimiting.responseTimes.length
      )}ms`
    : "No rate limiting tests performed"
}

## Security Headers Tests
${
  testResults.securityHeaders
    ?.map(
      (result) =>
        `- ${result.endpoint}: Score ${result.score}% ${
          result.missing.length > 0
            ? `(Missing: ${result.missing.join(", ")})`
            : ""
        }`
    )
    .join("\n") || "No security headers tests performed"
}

## File Upload Tests
${
  testResults.fileUpload
    ? `- Malicious files tested: ${testResults.fileUpload.maliciousFiles.length}
- Files accepted: ${
        testResults.fileUpload.maliciousFiles.filter((f) => f.accepted).length
      }
- Files rejected: ${
        testResults.fileUpload.maliciousFiles.filter((f) => !f.accepted).length
      }`
    : "No file upload tests performed"
}

## Summary
- Total vulnerabilities found: ${this.countVulnerabilities(testResults)}
- Critical issues: ${this.countCriticalIssues(testResults)}
- Recommendations: ${this.generateRecommendations(testResults)}
    `;

    return report;
  }

  private countVulnerabilities(testResults: any): number {
    let count = 0;
    if (testResults.sqlInjection)
      count += testResults.sqlInjection.filter((r: any) => r.vulnerable).length;
    if (testResults.xss)
      count += testResults.xss.filter((r: any) => r.vulnerable).length;
    if (testResults.csrf)
      count += testResults.csrf.filter((r: any) => r.vulnerable).length;
    if (testResults.authBypass)
      count += testResults.authBypass.filter((r: any) => r.bypassed).length;
    return count;
  }

  private countCriticalIssues(testResults: any): number {
    let count = 0;
    if (testResults.sqlInjection)
      count += testResults.sqlInjection.filter((r: any) => r.vulnerable).length;
    if (testResults.authBypass)
      count += testResults.authBypass.filter((r: any) => r.bypassed).length;
    return count;
  }

  private generateRecommendations(testResults: any): string {
    const recommendations = [];

    if (testResults.sqlInjection?.some((r: any) => r.vulnerable)) {
      recommendations.push("Implement parameterized queries");
    }
    if (testResults.xss?.some((r: any) => r.vulnerable)) {
      recommendations.push("Implement output encoding");
    }
    if (testResults.csrf?.some((r: any) => r.vulnerable)) {
      recommendations.push("Implement CSRF tokens");
    }
    if (testResults.authBypass?.some((r: any) => r.bypassed)) {
      recommendations.push("Strengthen authentication mechanisms");
    }
    if (!testResults.rateLimiting?.rateLimited) {
      recommendations.push("Implement rate limiting");
    }
    if (testResults.securityHeaders?.some((r: any) => r.score < 80)) {
      recommendations.push("Implement missing security headers");
    }

    return recommendations.join(", ") || "No specific recommendations";
  }
}

// Export security testing utilities
export const securityTestingUtils = {
  SecurityTestingUtils,
};
