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


// Bundle Analysis Utilities

import { execSync } from "child_process";
import { writeFileSync, readFileSync } from "fs";
import { join } from "path";

export class BundleAnalyzer {
  /**
   * Analyze bundle size and generate report
   */
  static async analyzeBundle(): Promise<{
    clientBundle: BundleInfo;
    serverBundle: BundleInfo;
    recommendations: string[];
  }> {
    try {
      // Run bundle analysis
      execSync("npm run analyze", { stdio: "pipe" });

      // Parse bundle analysis results
      const clientBundle = this.parseBundleInfo("client");
      const serverBundle = this.parseBundleInfo("server");

      // Generate recommendations
      const recommendations = this.generateRecommendations(
        clientBundle,
        serverBundle
      );

      return {
        clientBundle,
        serverBundle,
        recommendations,
      };
    } catch (error) {
      console.error("Bundle analysis failed:", error);
      throw error;
    }
  }

  /**
   * Parse bundle information from analysis results
   */
  private static parseBundleInfo(type: "client" | "server"): BundleInfo {
    // This would parse the actual bundle analysis output
    // For now, we'll return mock data structure
    return {
      totalSize: 0,
      gzippedSize: 0,
      chunks: [],
      modules: [],
      assets: [],
    };
  }

  /**
   * Generate optimization recommendations
   */
  private static generateRecommendations(
    clientBundle: BundleInfo,
    serverBundle: BundleInfo
  ): string[] {
    const recommendations: string[] = [];

    // Check bundle size thresholds
    if (clientBundle.totalSize > 1000000) {
      // 1MB
      recommendations.push(
        "Client bundle is large (>1MB). Consider code splitting."
      );
    }

    if (clientBundle.gzippedSize > 250000) {
      // 250KB
      recommendations.push(
        "Gzipped client bundle is large (>250KB). Consider tree shaking."
      );
    }

    // Check for large modules
    const largeModules = clientBundle.modules.filter((m) => m.size > 100000); // 100KB
    if (largeModules.length > 0) {
      recommendations.push(
        `Large modules detected: ${largeModules.map((m) => m.name).join(", ")}`
      );
    }

    // Check for duplicate dependencies
    const duplicateDeps = this.findDuplicateDependencies(clientBundle);
    if (duplicateDeps.length > 0) {
      recommendations.push(
        `Duplicate dependencies found: ${duplicateDeps.join(", ")}`
      );
    }

    return recommendations;
  }

  /**
   * Find duplicate dependencies
   */
  private static findDuplicateDependencies(bundle: BundleInfo): string[] {
    const duplicates: string[] = [];
    const moduleCounts: { [key: string]: number } = {};

    bundle.modules.forEach((module) => {
      const packageName = this.extractPackageName(module.name);
      if (packageName) {
        moduleCounts[packageName] = (moduleCounts[packageName] || 0) + 1;
      }
    });

    Object.entries(moduleCounts).forEach(([packageName, count]) => {
      if (count > 1) {
        duplicates.push(packageName);
      }
    });

    return duplicates;
  }

  /**
   * Extract package name from module path
   */
  private static extractPackageName(modulePath: string): string | null {
    const match = modulePath.match(/node_modules\/([^/]+)/);
    return match ? match[1] : null;
  }

  /**
   * Generate bundle optimization report
   */
  static generateReport(analysis: {
    clientBundle: BundleInfo;
    serverBundle: BundleInfo;
    recommendations: string[];
  }): string {
    const report = `
# Bundle Analysis Report

## Client Bundle
- Total Size: ${this.formatBytes(analysis.clientBundle.totalSize)}
- Gzipped Size: ${this.formatBytes(analysis.clientBundle.gzippedSize)}
- Number of Chunks: ${analysis.clientBundle.chunks.length}
- Number of Modules: ${analysis.clientBundle.modules.length}

## Server Bundle
- Total Size: ${this.formatBytes(analysis.serverBundle.totalSize)}
- Gzipped Size: ${this.formatBytes(analysis.serverBundle.gzippedSize)}
- Number of Chunks: ${analysis.serverBundle.chunks.length}
- Number of Modules: ${analysis.serverBundle.modules.length}

## Recommendations
${analysis.recommendations.map((rec) => `- ${rec}`).join("\n")}

## Top 10 Largest Modules (Client)
${analysis.clientBundle.modules
  .sort((a, b) => b.size - a.size)
  .slice(0, 10)
  .map((module) => `- ${module.name}: ${this.formatBytes(module.size)}`)
  .join("\n")}

## Top 10 Largest Assets (Client)
${analysis.clientBundle.assets
  .sort((a, b) => b.size - a.size)
  .slice(0, 10)
  .map((asset) => `- ${asset.name}: ${this.formatBytes(asset.size)}`)
  .join("\n")}
`;

    return report;
  }

  /**
   * Format bytes to human readable format
   */
  private static formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  /**
   * Save bundle analysis report to file
   */
  static saveReport(
    report: string,
    filename: string = "bundle-analysis-report.md"
  ): void {
    const reportPath = join(process.cwd(), filename);
    writeFileSync(reportPath, report);
    console.log(`Bundle analysis report saved to: ${reportPath}`);
  }

  /**
   * Compare bundle sizes between builds
   */
  static compareBundles(
    currentBundle: BundleInfo,
    previousBundle: BundleInfo
  ): ComparisonResult {
    const sizeDiff = currentBundle.totalSize - previousBundle.totalSize;
    const gzippedDiff = currentBundle.gzippedSize - previousBundle.gzippedSize;

    return {
      totalSizeChange: {
        absolute: sizeDiff,
        percentage: (sizeDiff / previousBundle.totalSize) * 100,
      },
      gzippedSizeChange: {
        absolute: gzippedDiff,
        percentage: (gzippedDiff / previousBundle.gzippedSize) * 100,
      },
      isLarger: sizeDiff > 0,
      isSignificantlyLarger: sizeDiff > 100000, // 100KB
    };
  }
}

// Type definitions
export interface BundleInfo {
  totalSize: number;
  gzippedSize: number;
  chunks: ChunkInfo[];
  modules: ModuleInfo[];
  assets: AssetInfo[];
}

export interface ChunkInfo {
  name: string;
  size: number;
  gzippedSize: number;
  modules: string[];
}

export interface ModuleInfo {
  name: string;
  size: number;
  gzippedSize: number;
  chunks: string[];
}

export interface AssetInfo {
  name: string;
  size: number;
  gzippedSize: number;
  type: string;
}

export interface ComparisonResult {
  totalSizeChange: {
    absolute: number;
    percentage: number;
  };
  gzippedSizeChange: {
    absolute: number;
    percentage: number;
  };
  isLarger: boolean;
  isSignificantlyLarger: boolean;
}

// Bundle optimization utilities
export class BundleOptimizer {
  /**
   * Get optimization suggestions based on bundle analysis
   */
  static getOptimizationSuggestions(
    bundle: BundleInfo
  ): OptimizationSuggestion[] {
    const suggestions: OptimizationSuggestion[] = [];

    // Check for large libraries
    const largeLibraries = bundle.modules.filter(
      (module) => module.size > 50000 && this.isLibrary(module.name)
    );

    if (largeLibraries.length > 0) {
      suggestions.push({
        type: "library",
        priority: "high",
        title: "Large Libraries Detected",
        description: `Consider lazy loading or replacing large libraries: ${largeLibraries
          .map((l) => l.name)
          .join(", ")}`,
        impact: "high",
        effort: "medium",
      });
    }

    // Check for unused code
    const unusedModules = bundle.modules.filter(
      (module) => module.chunks.length === 0
    );
    if (unusedModules.length > 0) {
      suggestions.push({
        type: "unused",
        priority: "medium",
        title: "Unused Code Detected",
        description: `${unusedModules.length} modules appear to be unused`,
        impact: "medium",
        effort: "low",
      });
    }

    // Check for duplicate code
    const duplicates = this.findDuplicates(bundle.modules);
    if (duplicates.length > 0) {
      suggestions.push({
        type: "duplicate",
        priority: "medium",
        title: "Duplicate Code Detected",
        description: `Duplicate modules found: ${duplicates.join(", ")}`,
        impact: "medium",
        effort: "medium",
      });
    }

    return suggestions;
  }

  /**
   * Check if module is a third-party library
   */
  private static isLibrary(moduleName: string): boolean {
    return moduleName.includes("node_modules");
  }

  /**
   * Find duplicate modules
   */
  private static findDuplicates(modules: ModuleInfo[]): string[] {
    const duplicates: string[] = [];
    const moduleNames: { [key: string]: number } = {};

    modules.forEach((module) => {
      const baseName = module.name.split("/").pop() || module.name;
      moduleNames[baseName] = (moduleNames[baseName] || 0) + 1;
    });

    Object.entries(moduleNames).forEach(([name, count]) => {
      if (count > 1) {
        duplicates.push(name);
      }
    });

    return duplicates;
  }
}

export interface OptimizationSuggestion {
  type: "library" | "unused" | "duplicate" | "compression" | "splitting";
  priority: "low" | "medium" | "high";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  effort: "low" | "medium" | "high";
}
