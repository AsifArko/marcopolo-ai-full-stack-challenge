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
  DashboardLayout,
  BreadcrumbPage,
  ContentSection,
} from "@/components/layout";
import { DataSourceCard } from "@/components/data-sources/data-source-card";
import { ConnectionManagementDialog } from "@/components/data-sources/connection-management-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Database,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Info,
} from "lucide-react";
import {
  DataSourceConnection,
  DataSourceType,
  DATA_SOURCE_CONFIGS,
  ConnectionTestResult,
  SyncResult,
} from "@/types/data-source";
import { cn } from "@/lib/utils";

export default function DataSourcesPage() {
  const [connections, setConnections] = useState<DataSourceConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedConnection, setSelectedConnection] =
    useState<DataSourceConnection | null>(null);
  const [isManagementDialogOpen, setIsManagementDialogOpen] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Load connections on mount
  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/data-sources");
      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      } else {
        throw new Error("Failed to load connections");
      }
    } catch (error) {
      console.error("Error loading connections:", error);
      setAlert({
        type: "error",
        message: "Failed to load data source connections",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = (sourceType: DataSourceType) => {
    const config = DATA_SOURCE_CONFIGS[sourceType];
    window.location.href = config.authUrl;
  };

  const handleDisconnect = async (connectionId: string) => {
    try {
      const response = await fetch(`/api/data-sources/${connectionId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setConnections((prev) =>
          prev.filter((conn) => conn.id !== connectionId)
        );
        setAlert({
          type: "success",
          message: "Data source disconnected successfully",
        });
      } else {
        throw new Error("Failed to disconnect");
      }
    } catch (error) {
      console.error("Error disconnecting:", error);
      setAlert({ type: "error", message: "Failed to disconnect data source" });
    }
  };

  const handleTest = async (connectionId: string) => {
    try {
      const response = await fetch(`/api/data-sources/${connectionId}/test`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        const testResult: ConnectionTestResult = data.testResult;

        if (testResult.success) {
          setAlert({ type: "success", message: testResult.message });
          // Update connection status
          setConnections((prev) =>
            prev.map((conn) =>
              conn.id === connectionId ? { ...conn, status: "active" } : conn
            )
          );
        } else {
          setAlert({ type: "error", message: testResult.message });
          // Update connection status
          setConnections((prev) =>
            prev.map((conn) =>
              conn.id === connectionId ? { ...conn, status: "error" } : conn
            )
          );
        }
      } else {
        throw new Error("Failed to test connection");
      }
    } catch (error) {
      console.error("Error testing connection:", error);
      setAlert({ type: "error", message: "Failed to test connection" });
    }
  };

  const handleSync = async (connectionId: string) => {
    try {
      const response = await fetch(`/api/data-sources/${connectionId}/sync`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        const syncResult: SyncResult = data.syncResult;

        if (syncResult.success) {
          setAlert({
            type: "success",
            message: `Data sync completed. ${syncResult.recordsProcessed} records processed.`,
          });
          // Update last sync time
          setConnections((prev) =>
            prev.map((conn) =>
              conn.id === connectionId
                ? { ...conn, lastSync: syncResult.lastSyncTime }
                : conn
            )
          );
        } else {
          setAlert({
            type: "error",
            message: syncResult.error || "Sync failed",
          });
        }
      } else {
        throw new Error("Failed to sync data");
      }
    } catch (error) {
      console.error("Error syncing data:", error);
      setAlert({ type: "error", message: "Failed to sync data" });
    }
  };

  const openManagementDialog = (connection: DataSourceConnection) => {
    setSelectedConnection(connection);
    setIsManagementDialogOpen(true);
  };

  const closeManagementDialog = () => {
    setSelectedConnection(null);
    setIsManagementDialogOpen(false);
  };

  const getConnectionForSource = (sourceType: DataSourceType) => {
    return connections.find((conn) => conn.sourceType === sourceType);
  };

  const getConnectionStats = () => {
    const total = connections.length;
    const active = connections.filter(
      (conn) => conn.status === "active"
    ).length;
    const error = connections.filter((conn) => conn.status === "error").length;
    const pending = connections.filter(
      (conn) => conn.status === "pending"
    ).length;

    return { total, active, error, pending };
  };

  const stats = getConnectionStats();

  return (
    <DashboardLayout>
      <BreadcrumbPage
        title="Data Sources"
        description="Connect and manage your data sources for AI-powered campaign generation"
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Data Sources", href: "/data-sources" },
        ]}
      />

      {/* Alert */}
      {alert && (
        <Alert
          className={cn(
            "mb-6",
            alert.type === "success" &&
              "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950",
            alert.type === "error" &&
              "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950",
            alert.type === "info" &&
              "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950"
          )}
        >
          {alert.type === "success" && (
            <CheckCircle className="h-4 w-4 text-green-600" />
          )}
          {alert.type === "error" && (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          {alert.type === "info" && <Info className="h-4 w-4 text-blue-600" />}
          <AlertDescription
            className={cn(
              alert.type === "success" && "text-green-800 dark:text-green-200",
              alert.type === "error" && "text-red-800 dark:text-red-200",
              alert.type === "info" && "text-blue-800 dark:text-blue-200"
            )}
          >
            {alert.message}
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Overview */}
      <ContentSection
        title="Connection Overview"
        description="Summary of your data source connections"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Connections
              </CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Data sources</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.active}
              </div>
              <p className="text-xs text-muted-foreground">
                Working connections
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Errors</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.error}
              </div>
              <p className="text-xs text-muted-foreground">Need attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <RefreshCw className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pending}
              </div>
              <p className="text-xs text-muted-foreground">In progress</p>
            </CardContent>
          </Card>
        </div>
      </ContentSection>

      {/* Data Source Cards */}
      <ContentSection
        title="Available Data Sources"
        description="Connect your data sources to enable AI-powered insights"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(DATA_SOURCE_CONFIGS).map((config) => {
            const connection = getConnectionForSource(config.type);

            return (
              <DataSourceCard
                key={config.type}
                config={config}
                connection={connection}
                onConnect={() => handleConnect(config.type)}
                onDisconnect={() =>
                  connection && openManagementDialog(connection)
                }
                onTest={() => connection && handleTest(connection.id)}
                onSync={() => connection && handleSync(connection.id)}
                isLoading={isLoading}
              />
            );
          })}
        </div>
      </ContentSection>

      {/* Connection Management Dialog */}
      <ConnectionManagementDialog
        connection={selectedConnection}
        isOpen={isManagementDialogOpen}
        onClose={closeManagementDialog}
        onTest={handleTest}
        onSync={handleSync}
        onDisconnect={handleDisconnect}
      />
    </DashboardLayout>
  );
}
