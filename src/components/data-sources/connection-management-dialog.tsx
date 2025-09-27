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

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  RefreshCw,
  Trash2,
  TestTube,
  ExternalLink,
  Settings,
} from "lucide-react";
import { DataSourceConnection, ConnectionStatus } from "@/types/data-source";
import { cn } from "@/lib/utils";

interface ConnectionManagementDialogProps {
  connection: DataSourceConnection | null;
  isOpen: boolean;
  onClose: () => void;
  onTest: (connectionId: string) => Promise<void>;
  onSync: (connectionId: string) => Promise<void>;
  onDisconnect: (connectionId: string) => Promise<void>;
}

export function ConnectionManagementDialog({
  connection,
  isOpen,
  onClose,
  onTest,
  onSync,
  onDisconnect,
}: ConnectionManagementDialogProps) {
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  if (!connection) return null;

  const getStatusIcon = (status: ConnectionStatus) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case "expired":
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: ConnectionStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "error":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "expired":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    try {
      await onTest(connection.id);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await onSync(connection.id);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    if (
      !confirm(
        "Are you sure you want to disconnect this data source? This will stop all data synchronization."
      )
    ) {
      return;
    }

    setIsDisconnecting(true);
    try {
      await onDisconnect(connection.id);
      onClose();
    } finally {
      setIsDisconnecting(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatLastSync = (date?: Date) => {
    if (!date) return "Never";

    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <div className="text-2xl">
              {connection.sourceType === "gtm" && "📊"}
              {connection.sourceType === "facebook" && "📱"}
              {connection.sourceType === "shopify" && "🛍️"}
            </div>
            <div>
              <div className="text-lg font-semibold">
                {connection.sourceType === "gtm" && "Google Tag Manager"}
                {connection.sourceType === "facebook" && "Facebook Pixel"}
                {connection.sourceType === "shopify" && "Shopify"}
              </div>
              <div className="flex items-center space-x-2 mt-1">
                {getStatusIcon(connection.status)}
                <Badge className={getStatusColor(connection.status)}>
                  {connection.status}
                </Badge>
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            Manage your data source connection and synchronization settings.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Connection Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Connection Details</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Connected
                </label>
                <p className="text-sm">{formatDate(connection.createdAt)}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Last Updated
                </label>
                <p className="text-sm">{formatDate(connection.updatedAt)}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Last Sync
                </label>
                <p className="text-sm">{formatLastSync(connection.lastSync)}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Status
                </label>
                <p className="text-sm capitalize">{connection.status}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Connection Data */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Connection Information</h3>

            <div className="space-y-2">
              {connection.sourceType === "gtm" &&
                connection.connectionData.gtm && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Account ID:</span>
                      <span className="text-sm font-mono">
                        {connection.connectionData.gtm.accountId}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Container ID:</span>
                      <span className="text-sm font-mono">
                        {connection.connectionData.gtm.containerId}
                      </span>
                    </div>
                  </>
                )}

              {connection.sourceType === "facebook" &&
                connection.connectionData.facebook && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Pixel ID:</span>
                      <span className="text-sm font-mono">
                        {connection.connectionData.facebook.pixelId}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">
                        Ad Account ID:
                      </span>
                      <span className="text-sm font-mono">
                        {connection.connectionData.facebook.adAccountId}
                      </span>
                    </div>
                  </>
                )}

              {connection.sourceType === "shopify" &&
                connection.connectionData.shopify && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Shop Domain:</span>
                      <span className="text-sm font-mono">
                        {connection.connectionData.shopify.shopDomain}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Scopes:</span>
                      <span className="text-sm">
                        {connection.connectionData.shopify.accessScopes?.join(
                          ", "
                        )}
                      </span>
                    </div>
                  </>
                )}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Actions</h3>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={handleTest}
                disabled={isTesting}
              >
                <TestTube className="h-4 w-4 mr-2" />
                {isTesting ? "Testing..." : "Test Connection"}
              </Button>

              <Button
                variant="outline"
                onClick={handleSync}
                disabled={isSyncing}
              >
                <RefreshCw
                  className={cn("h-4 w-4 mr-2", isSyncing && "animate-spin")}
                />
                {isSyncing ? "Syncing..." : "Sync Data"}
              </Button>

              <Button
                variant="destructive"
                onClick={handleDisconnect}
                disabled={isDisconnecting}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isDisconnecting ? "Disconnecting..." : "Disconnect"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
