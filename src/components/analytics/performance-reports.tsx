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


"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText,
  Download,
  Calendar,
  Filter,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  AnalyticsReport,
  ReportType,
  ReportData,
  ReportInsight,
  ChartData,
} from "@/types/analytics";
import { ChartFactory } from "./chart-components";

interface PerformanceReportsProps {
  campaignId?: string;
  userId?: string;
}

export function PerformanceReports({
  campaignId,
  userId,
}: PerformanceReportsProps) {
  const [reports, setReports] = useState<AnalyticsReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<AnalyticsReport | null>(
    null
  );
  const [reportType, setReportType] = useState<ReportType>("performance");
  const [reportTitle, setReportTitle] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [dateRange, setDateRange] = useState("30d");

  useEffect(() => {
    fetchReports();
  }, [campaignId, userId]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (campaignId) params.append("campaignId", campaignId);
      if (userId) params.append("userId", userId);

      const response = await fetch(
        `/api/analytics/reports?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    if (!reportTitle.trim()) return;

    setGenerating(true);
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(
        endDate.getDate() - parseInt(dateRange.replace("d", ""))
      );

      const response = await fetch("/api/analytics/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          campaignAnalyticsId: campaignId || "default",
          reportType,
          title: reportTitle,
          description: reportDescription,
          filters: {
            dateRange: {
              start: startDate,
              end: endDate,
            },
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setReports((prev) => [data.report, ...prev]);
        setSelectedReport(data.report);
        setReportTitle("");
        setReportDescription("");
      }
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setGenerating(false);
    }
  };

  const exportReport = async (report: AnalyticsReport) => {
    try {
      const response = await fetch("/api/analytics/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          campaignId,
          format: "pdf",
          filters: report.filters,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // In a real implementation, you would trigger a download
        console.log("Export created:", data.exportId);
      }
    } catch (error) {
      console.error("Error exporting report:", error);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const getReportTypeColor = (type: ReportType) => {
    switch (type) {
      case "performance":
        return "bg-blue-100 text-blue-800";
      case "channel":
        return "bg-green-100 text-green-800";
      case "audience":
        return "bg-purple-100 text-purple-800";
      case "custom":
        return "bg-gray-100 text-gray-800";
      case "comparison":
        return "bg-yellow-100 text-yellow-800";
      case "trend":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getInsightIcon = (type: ReportInsight["type"]) => {
    switch (type) {
      case "positive":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "negative":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <BarChart3 className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Performance Reports</h2>
          <p className="text-gray-600">
            Generate and view detailed campaign reports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchReports}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="generate">Generate</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <RefreshCw className="h-6 w-6 animate-spin" />
              <span className="ml-2">Loading reports...</span>
            </div>
          ) : reports.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {reports.map((report) => (
                <Card
                  key={report.id}
                  className={`cursor-pointer transition-colors ${
                    selectedReport?.id === report.id
                      ? "ring-2 ring-blue-500"
                      : ""
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {report.title}
                        </CardTitle>
                        {report.description && (
                          <CardDescription className="mt-1">
                            {report.description}
                          </CardDescription>
                        )}
                      </div>
                      <Badge className={getReportTypeColor(report.reportType)}>
                        {report.reportType}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>Generated: {formatDate(report.generatedAt)}</span>
                      </div>

                      {report.expiresAt && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>Expires: {formatDate(report.expiresAt)}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            exportReport(report);
                          }}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4" />
                  <p>No reports available</p>
                  <p className="text-sm">
                    Generate your first report to get started
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Report Details */}
          {selectedReport && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedReport.title}</CardTitle>
                    {selectedReport.description && (
                      <CardDescription>
                        {selectedReport.description}
                      </CardDescription>
                    )}
                  </div>
                  <Badge
                    className={getReportTypeColor(selectedReport.reportType)}
                  >
                    {selectedReport.reportType}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Report Summary */}
                {selectedReport.data.summary && (
                  <div>
                    <h4 className="font-semibold mb-3">Summary</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Impressions</p>
                        <p className="text-xl font-bold">
                          {selectedReport.data.summary.totalImpressions.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Clicks</p>
                        <p className="text-xl font-bold">
                          {selectedReport.data.summary.totalClicks.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Conversions</p>
                        <p className="text-xl font-bold">
                          {selectedReport.data.summary.totalConversions.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Revenue</p>
                        <p className="text-xl font-bold">
                          $
                          {selectedReport.data.summary.totalRevenue.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Charts */}
                {selectedReport.data.charts &&
                  selectedReport.data.charts.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Charts</h4>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {selectedReport.data.charts.map((chart) => (
                          <ChartFactory key={chart.id} data={chart} />
                        ))}
                      </div>
                    </div>
                  )}

                {/* Insights */}
                {selectedReport.data.insights &&
                  selectedReport.data.insights.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Insights</h4>
                      <div className="space-y-3">
                        {selectedReport.data.insights.map((insight) => (
                          <div
                            key={insight.id}
                            className={`p-4 rounded-lg border ${
                              insight.type === "positive"
                                ? "bg-green-50 border-green-200"
                                : insight.type === "negative"
                                ? "bg-red-50 border-red-200"
                                : insight.type === "warning"
                                ? "bg-yellow-50 border-yellow-200"
                                : "bg-gray-50 border-gray-200"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              {getInsightIcon(insight.type)}
                              <div className="flex-1">
                                <h5 className="font-medium">{insight.title}</h5>
                                <p className="text-sm text-gray-600 mt-1">
                                  {insight.description}
                                </p>
                                {insight.suggestions &&
                                  insight.suggestions.length > 0 && (
                                    <div className="mt-2">
                                      <p className="text-xs font-medium text-gray-700 mb-1">
                                        Suggestions:
                                      </p>
                                      <ul className="text-xs text-gray-600 space-y-1">
                                        {insight.suggestions.map(
                                          (suggestion, index) => (
                                            <li key={index}>• {suggestion}</li>
                                          )
                                        )}
                                      </ul>
                                    </div>
                                  )}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {insight.impact} impact
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Recommendations */}
                {selectedReport.data.recommendations &&
                  selectedReport.data.recommendations.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Recommendations</h4>
                      <div className="space-y-2">
                        {selectedReport.data.recommendations.map(
                          (recommendation, index) => (
                            <div
                              key={index}
                              className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg"
                            >
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                              <p className="text-sm">{recommendation}</p>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="generate" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate New Report</CardTitle>
              <CardDescription>
                Create a detailed performance report for your campaign
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="reportType">Report Type</Label>
                  <Select
                    value={reportType}
                    onValueChange={(value) =>
                      setReportType(value as ReportType)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="performance">Performance</SelectItem>
                      <SelectItem value="channel">Channel Analysis</SelectItem>
                      <SelectItem value="audience">
                        Audience Insights
                      </SelectItem>
                      <SelectItem value="comparison">Comparison</SelectItem>
                      <SelectItem value="trend">Trend Analysis</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="dateRange">Date Range</Label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                      <SelectItem value="1y">Last year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="reportTitle">Report Title</Label>
                <Input
                  id="reportTitle"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="Enter report title..."
                />
              </div>

              <div>
                <Label htmlFor="reportDescription">
                  Description (Optional)
                </Label>
                <Textarea
                  id="reportDescription"
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Enter report description..."
                  rows={3}
                />
              </div>

              <Button
                onClick={generateReport}
                disabled={generating || !reportTitle.trim()}
                className="w-full"
              >
                {generating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Report
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
