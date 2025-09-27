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
import { useSocket } from "@/hooks/use-socket";
import {
  BarChart3,
  ShoppingBag,
  AlertTriangle,
  Facebook,
  Link,
} from "lucide-react";

interface DataSyncProgress {
  connectionId: string;
  progress: number;
  recordsProcessed: number;
}

interface StreamingDataSyncProps {
  connections: Array<{
    id: string;
    sourceType: string;
    status: string;
    lastSync?: Date;
  }>;
  onSyncComplete?: (connectionId: string, recordsProcessed: number) => void;
}

export function StreamingDataSync({
  connections,
  onSyncComplete,
}: StreamingDataSyncProps) {
  const [syncingConnections, setSyncingConnections] = useState<Set<string>>(
    new Set()
  );
  const [syncProgress, setSyncProgress] = useState<
    Map<string, DataSyncProgress>
  >(new Map());
  const [syncErrors, setSyncErrors] = useState<Map<string, string>>(new Map());
  const { socket, isConnected, emit, on, off } = useSocket();

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    const handleProgress = (data: DataSyncProgress) => {
      setSyncProgress((prev) => new Map(prev.set(data.connectionId, data)));
    };

    const handleComplete = (data: {
      connectionId: string;
      recordsProcessed: number;
    }) => {
      setSyncingConnections((prev) => {
        const newSet = new Set(prev);
        newSet.delete(data.connectionId);
        return newSet;
      });
      setSyncProgress((prev) => {
        const newMap = new Map(prev);
        newMap.delete(data.connectionId);
        return newMap;
      });
      setSyncErrors((prev) => {
        const newMap = new Map(prev);
        newMap.delete(data.connectionId);
        return newMap;
      });

      if (onSyncComplete) {
        onSyncComplete(data.connectionId, data.recordsProcessed);
      }
    };

    const handleError = (data: { connectionId: string; error: string }) => {
      setSyncingConnections((prev) => {
        const newSet = new Set(prev);
        newSet.delete(data.connectionId);
        return newSet;
      });
      setSyncErrors((prev) => new Map(prev.set(data.connectionId, data.error)));
    };

    on("data-sync-progress", handleProgress);
    on("data-sync-complete", handleComplete);
    on("data-sync-error", handleError);

    return () => {
      off("data-sync-progress", handleProgress);
      off("data-sync-complete", handleComplete);
      off("data-sync-error", handleError);
    };
  }, [socket, on, off, onSyncComplete]);

  const handleSync = (connectionId: string) => {
    if (!isConnected || syncingConnections.has(connectionId)) return;

    setSyncingConnections((prev) => new Set(prev.add(connectionId)));
    setSyncErrors((prev) => {
      const newMap = new Map(prev);
      newMap.delete(connectionId);
      return newMap;
    });

    emit("data-sync-request", { connectionId });
  };

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case "gtm":
        return BarChart3;
      case "facebook":
        return Facebook;
      case "shopify":
        return ShoppingBag;
      default:
        return Link;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatLastSync = (lastSync?: Date) => {
    if (!lastSync) return "Never";
    return lastSync.toLocaleString();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Real-time Data Synchronization</CardTitle>
          <CardDescription>
            Monitor data sync progress across all your connected sources
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {connections.map((connection) => {
              const isSyncing = syncingConnections.has(connection.id);
              const progress = syncProgress.get(connection.id);
              const error = syncErrors.get(connection.id);

              return (
                <div
                  key={connection.id}
                  className="border rounded-lg p-4 space-y-3"
                >
                  {/* Connection Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {React.createElement(
                        getSourceIcon(connection.sourceType),
                        { className: "w-6 h-6 text-gray-600" }
                      )}
                      <div>
                        <h3 className="font-medium capitalize">
                          {connection.sourceType}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Last sync: {formatLastSync(connection.lastSync)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(connection.status)}>
                        {connection.status}
                      </Badge>

                      <Button
                        size="sm"
                        onClick={() => handleSync(connection.id)}
                        disabled={
                          !isConnected ||
                          isSyncing ||
                          connection.status === "error"
                        }
                      >
                        {isSyncing ? "Syncing..." : "Sync Now"}
                      </Button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {isSyncing && progress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Syncing data...</span>
                        <span>{progress.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress.progress}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-500">
                        {progress.recordsProcessed.toLocaleString()} records
                        processed
                      </div>
                    </div>
                  )}

                  {/* Error Display */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <span className="text-sm text-red-700">{error}</span>
                      </div>
                    </div>
                  )}

                  {/* Connection Status */}
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        isConnected ? "bg-green-500" : "bg-red-500"
                      }`}
                    />
                    <span>
                      {isConnected
                        ? "Connected to sync service"
                        : "Disconnected"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sync Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Sync Summary</CardTitle>
          <CardDescription>Overview of synchronization status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {connections.length}
              </div>
              <div className="text-sm text-gray-500">Total Connections</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {connections.filter((c) => c.status === "active").length}
              </div>
              <div className="text-sm text-gray-500">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {syncingConnections.size}
              </div>
              <div className="text-sm text-gray-500">Currently Syncing</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
