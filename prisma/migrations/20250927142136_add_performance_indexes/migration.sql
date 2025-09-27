-- CreateIndex
CREATE INDEX "analytics_metrics_campaignAnalyticsId_idx" ON "analytics_metrics"("campaignAnalyticsId");

-- CreateIndex
CREATE INDEX "analytics_metrics_metricType_idx" ON "analytics_metrics"("metricType");

-- CreateIndex
CREATE INDEX "analytics_metrics_channel_idx" ON "analytics_metrics"("channel");

-- CreateIndex
CREATE INDEX "analytics_metrics_timestamp_idx" ON "analytics_metrics"("timestamp");

-- CreateIndex
CREATE INDEX "analytics_metrics_campaignAnalyticsId_metricType_idx" ON "analytics_metrics"("campaignAnalyticsId", "metricType");

-- CreateIndex
CREATE INDEX "analytics_metrics_campaignAnalyticsId_timestamp_idx" ON "analytics_metrics"("campaignAnalyticsId", "timestamp");

-- CreateIndex
CREATE INDEX "analytics_metrics_metricType_timestamp_idx" ON "analytics_metrics"("metricType", "timestamp");

-- CreateIndex
CREATE INDEX "campaigns_userId_idx" ON "campaigns"("userId");

-- CreateIndex
CREATE INDEX "campaigns_status_idx" ON "campaigns"("status");

-- CreateIndex
CREATE INDEX "campaigns_createdAt_idx" ON "campaigns"("createdAt");

-- CreateIndex
CREATE INDEX "campaigns_userId_status_idx" ON "campaigns"("userId", "status");

-- CreateIndex
CREATE INDEX "campaigns_userId_createdAt_idx" ON "campaigns"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "chat_messages_sessionId_idx" ON "chat_messages"("sessionId");

-- CreateIndex
CREATE INDEX "chat_messages_role_idx" ON "chat_messages"("role");

-- CreateIndex
CREATE INDEX "chat_messages_createdAt_idx" ON "chat_messages"("createdAt");

-- CreateIndex
CREATE INDEX "chat_messages_sessionId_createdAt_idx" ON "chat_messages"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "data_source_connections_userId_idx" ON "data_source_connections"("userId");

-- CreateIndex
CREATE INDEX "data_source_connections_sourceType_idx" ON "data_source_connections"("sourceType");

-- CreateIndex
CREATE INDEX "data_source_connections_status_idx" ON "data_source_connections"("status");

-- CreateIndex
CREATE INDEX "data_source_connections_userId_sourceType_idx" ON "data_source_connections"("userId", "sourceType");

-- CreateIndex
CREATE INDEX "data_source_connections_userId_status_idx" ON "data_source_connections"("userId", "status");
