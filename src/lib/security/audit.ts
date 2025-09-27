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
import { validateSecurityHeaders, testSecurityHeaders } from "./headers";
import { validateCorsRequest } from "./cors";
import { checkRateLimit } from "./rate-limiting";
import { validateSecurity } from "../validations/utils";

// Security audit checklist
export interface SecurityAuditChecklist {
  id: string;
  category: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "pass" | "fail" | "warning" | "not-applicable";
  details?: string;
  recommendation?: string;
}

// Security audit categories
export const securityAuditCategories = {
  authentication: "Authentication & Authorization",
  dataProtection: "Data Protection & Encryption",
  networkSecurity: "Network Security",
  inputValidation: "Input Validation & Sanitization",
  outputEncoding: "Output Encoding & XSS Prevention",
  sessionManagement: "Session Management",
  errorHandling: "Error Handling & Information Disclosure",
  logging: "Logging & Monitoring",
  dependencies: "Dependencies & Third-party Libraries",
  configuration: "Configuration & Deployment",
};

// Comprehensive security audit checklist
export const securityAuditChecklist: SecurityAuditChecklist[] = [
  // Authentication & Authorization
  {
    id: "auth-001",
    category: "authentication",
    description: "Strong password requirements implemented",
    severity: "high",
    status: "pass",
    recommendation: "Ensure passwords meet complexity requirements",
  },
  {
    id: "auth-002",
    category: "authentication",
    description: "Multi-factor authentication available",
    severity: "high",
    status: "fail",
    recommendation: "Implement MFA for all user accounts",
  },
  {
    id: "auth-003",
    category: "authentication",
    description: "Account lockout after failed attempts",
    severity: "medium",
    status: "pass",
    recommendation: "Configure appropriate lockout duration",
  },
  {
    id: "auth-004",
    category: "authentication",
    description: "Session timeout implemented",
    severity: "medium",
    status: "pass",
    recommendation: "Set appropriate session timeout duration",
  },

  // Data Protection & Encryption
  {
    id: "data-001",
    category: "dataProtection",
    description: "Sensitive data encrypted at rest",
    severity: "critical",
    status: "pass",
    recommendation: "Use strong encryption algorithms",
  },
  {
    id: "data-002",
    category: "dataProtection",
    description: "Data encrypted in transit (HTTPS)",
    severity: "critical",
    status: "pass",
    recommendation: "Ensure all communications use HTTPS",
  },
  {
    id: "data-003",
    category: "dataProtection",
    description: "Database connections encrypted",
    severity: "high",
    status: "pass",
    recommendation: "Use encrypted database connections",
  },
  {
    id: "data-004",
    category: "dataProtection",
    description: "API keys and secrets properly managed",
    severity: "high",
    status: "pass",
    recommendation: "Use environment variables for secrets",
  },

  // Network Security
  {
    id: "network-001",
    category: "networkSecurity",
    description: "CORS properly configured",
    severity: "medium",
    status: "pass",
    recommendation: "Restrict CORS to trusted origins only",
  },
  {
    id: "network-002",
    category: "networkSecurity",
    description: "Rate limiting implemented",
    severity: "medium",
    status: "pass",
    recommendation: "Configure appropriate rate limits",
  },
  {
    id: "network-003",
    category: "networkSecurity",
    description: "Security headers implemented",
    severity: "medium",
    status: "pass",
    recommendation: "Implement comprehensive security headers",
  },
  {
    id: "network-004",
    category: "networkSecurity",
    description: "IP whitelisting configured",
    severity: "low",
    status: "not-applicable",
    recommendation: "Consider IP whitelisting for admin access",
  },

  // Input Validation & Sanitization
  {
    id: "input-001",
    category: "inputValidation",
    description: "Input validation implemented",
    severity: "high",
    status: "pass",
    recommendation: "Validate all user inputs",
  },
  {
    id: "input-002",
    category: "inputValidation",
    description: "SQL injection prevention",
    severity: "critical",
    status: "pass",
    recommendation: "Use parameterized queries",
  },
  {
    id: "input-003",
    category: "inputValidation",
    description: "XSS prevention implemented",
    severity: "high",
    status: "pass",
    recommendation: "Sanitize and encode user inputs",
  },
  {
    id: "input-004",
    category: "inputValidation",
    description: "File upload validation",
    severity: "medium",
    status: "pass",
    recommendation: "Validate file types and sizes",
  },

  // Output Encoding & XSS Prevention
  {
    id: "output-001",
    category: "outputEncoding",
    description: "Output encoding implemented",
    severity: "high",
    status: "pass",
    recommendation: "Encode all outputs appropriately",
  },
  {
    id: "output-002",
    category: "outputEncoding",
    description: "Content Security Policy implemented",
    severity: "medium",
    status: "pass",
    recommendation: "Configure strict CSP policies",
  },

  // Session Management
  {
    id: "session-001",
    category: "sessionManagement",
    description: "Secure session cookies",
    severity: "medium",
    status: "pass",
    recommendation: "Use secure and httpOnly cookies",
  },
  {
    id: "session-002",
    category: "sessionManagement",
    description: "Session regeneration on login",
    severity: "medium",
    status: "pass",
    recommendation: "Regenerate session ID after login",
  },

  // Error Handling & Information Disclosure
  {
    id: "error-001",
    category: "errorHandling",
    description: "Generic error messages",
    severity: "medium",
    status: "pass",
    recommendation: "Avoid exposing sensitive information in errors",
  },
  {
    id: "error-002",
    category: "errorHandling",
    description: "Error logging implemented",
    severity: "low",
    status: "pass",
    recommendation: "Log errors for monitoring",
  },

  // Logging & Monitoring
  {
    id: "logging-001",
    category: "logging",
    description: "Security event logging",
    severity: "medium",
    status: "pass",
    recommendation: "Log all security-related events",
  },
  {
    id: "logging-002",
    category: "logging",
    description: "Audit trail implemented",
    severity: "medium",
    status: "pass",
    recommendation: "Maintain comprehensive audit logs",
  },

  // Dependencies & Third-party Libraries
  {
    id: "deps-001",
    category: "dependencies",
    description: "Dependencies regularly updated",
    severity: "medium",
    status: "warning",
    recommendation: "Keep dependencies up to date",
  },
  {
    id: "deps-002",
    category: "dependencies",
    description: "Vulnerability scanning implemented",
    severity: "high",
    status: "pass",
    recommendation: "Regularly scan for vulnerabilities",
  },

  // Configuration & Deployment
  {
    id: "config-001",
    category: "configuration",
    description: "Environment variables secured",
    severity: "high",
    status: "pass",
    recommendation: "Use secure environment variable management",
  },
  {
    id: "config-002",
    category: "configuration",
    description: "Production vs development configurations",
    severity: "medium",
    status: "pass",
    recommendation: "Separate production and development configs",
  },
];

// Security audit service
export class SecurityAuditService {
  private checklist: SecurityAuditChecklist[];

  constructor(checklist: SecurityAuditChecklist[] = securityAuditChecklist) {
    this.checklist = checklist;
  }

  // Run security audit
  async runAudit(): Promise<{
    overallScore: number;
    categoryScores: Record<string, number>;
    issues: SecurityAuditChecklist[];
    recommendations: string[];
  }> {
    const categoryScores: Record<string, number> = {};
    const issues: SecurityAuditChecklist[] = [];
    const recommendations: string[] = [];

    // Calculate scores by category
    const categories = Array.from(
      new Set(this.checklist.map((item) => item.category))
    );

    categories.forEach((category) => {
      const categoryItems = this.checklist.filter(
        (item) => item.category === category
      );
      const totalItems = categoryItems.length;
      const passedItems = categoryItems.filter(
        (item) => item.status === "pass"
      ).length;

      categoryScores[category] = Math.round((passedItems / totalItems) * 100);
    });

    // Calculate overall score
    const totalItems = this.checklist.length;
    const passedItems = this.checklist.filter(
      (item) => item.status === "pass"
    ).length;
    const overallScore = Math.round((passedItems / totalItems) * 100);

    // Collect issues and recommendations
    this.checklist.forEach((item) => {
      if (item.status === "fail" || item.status === "warning") {
        issues.push(item);
      }
      if (item.recommendation) {
        recommendations.push(item.recommendation);
      }
    });

    return {
      overallScore,
      categoryScores,
      issues,
      recommendations: Array.from(new Set(recommendations)),
    };
  }

  // Check specific security aspect
  async checkSecurityAspect(aspect: string): Promise<SecurityAuditChecklist[]> {
    return this.checklist.filter(
      (item) =>
        item.category === aspect ||
        item.description.toLowerCase().includes(aspect.toLowerCase())
    );
  }

  // Update checklist item status
  updateChecklistItem(
    id: string,
    status: SecurityAuditChecklist["status"],
    details?: string
  ): void {
    const item = this.checklist.find((item) => item.id === id);
    if (item) {
      item.status = status;
      if (details) {
        item.details = details;
      }
    }
  }

  // Generate security report
  async generateReport(): Promise<string> {
    const audit = await this.runAudit();
    const report = `
# Security Audit Report
Generated: ${new Date().toISOString()}

## Overall Security Score: ${audit.overallScore}%

## Category Scores:
${Object.entries(audit.categoryScores)
  .map(
    ([category, score]) =>
      `- ${
        securityAuditCategories[
          category as keyof typeof securityAuditCategories
        ]
      }: ${score}%`
  )
  .join("\n")}

## Issues Found: ${audit.issues.length}
${audit.issues
  .map(
    (issue: SecurityAuditChecklist) =>
      `- [${issue.severity.toUpperCase()}] ${issue.description}`
  )
  .join("\n")}

## Recommendations:
${audit.recommendations.map((rec: string) => `- ${rec}`).join("\n")}
    `;

    return report;
  }
}

// Security vulnerability scanner
export class VulnerabilityScanner {
  // Scan for common vulnerabilities
  async scanForVulnerabilities(request: NextRequest): Promise<{
    vulnerabilities: string[];
    riskLevel: "low" | "medium" | "high" | "critical";
  }> {
    const vulnerabilities: string[] = [];
    let riskLevel: "low" | "medium" | "high" | "critical" = "low";

    // Check for SQL injection attempts
    const url = request.url;
    const body = await request.text().catch(() => "");

    if (this.detectSQLInjection(url) || this.detectSQLInjection(body)) {
      vulnerabilities.push("SQL injection attempt detected");
      riskLevel = "critical";
    }

    // Check for XSS attempts
    if (this.detectXSS(url) || this.detectXSS(body)) {
      vulnerabilities.push("XSS attempt detected");
      riskLevel = "high";
    }

    // Check for path traversal
    if (this.detectPathTraversal(url)) {
      vulnerabilities.push("Path traversal attempt detected");
      riskLevel = "high";
    }

    // Check for command injection
    if (this.detectCommandInjection(url) || this.detectCommandInjection(body)) {
      vulnerabilities.push("Command injection attempt detected");
      riskLevel = "critical";
    }

    return { vulnerabilities, riskLevel };
  }

  private detectSQLInjection(input: string): boolean {
    const patterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
      /(\b(OR|AND)\s+\d+\s*=\s*\d+)/i,
      /(\b(OR|AND)\s+['"]\s*=\s*['"])/i,
      /(UNION\s+SELECT)/i,
      /(DROP\s+TABLE)/i,
    ];
    return patterns.some((pattern) => pattern.test(input));
  }

  private detectXSS(input: string): boolean {
    const patterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /javascript:/gi,
      /vbscript:/gi,
      /onload\s*=/gi,
      /onerror\s*=/gi,
    ];
    return patterns.some((pattern) => pattern.test(input));
  }

  private detectPathTraversal(input: string): boolean {
    const patterns = [/\.\.\//g, /\.\.\\/g, /\.\.%2f/gi, /\.\.%5c/gi];
    return patterns.some((pattern) => pattern.test(input));
  }

  private detectCommandInjection(input: string): boolean {
    const patterns = [
      /[;&|`$()]/g,
      /(rm\s+-rf|del\s+\/s|format\s+c:)/gi,
      /(wget|curl|nc|netcat)/gi,
    ];
    return patterns.some((pattern) => pattern.test(input));
  }
}

// Export security audit utilities
export const securityAuditUtils = {
  SecurityAuditService,
  VulnerabilityScanner,
  securityAuditChecklist,
  securityAuditCategories,
};
