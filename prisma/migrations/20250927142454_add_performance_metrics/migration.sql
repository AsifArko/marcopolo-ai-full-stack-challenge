-- CreateTable
CREATE TABLE "performance_metrics" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "userAgent" TEXT NOT NULL,
    "lcp" REAL,
    "fid" REAL,
    "cls" REAL,
    "fcp" REAL,
    "ttfb" REAL,
    "pageLoadTime" REAL,
    "domContentLoaded" REAL,
    "resourceLoadTime" REAL,
    "memoryUsage" JSONB,
    "networkInfo" JSONB,
    "userInteractions" JSONB,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "performance_metrics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "performance_metrics_userId_idx" ON "performance_metrics"("userId");

-- CreateIndex
CREATE INDEX "performance_metrics_timestamp_idx" ON "performance_metrics"("timestamp");

-- CreateIndex
CREATE INDEX "performance_metrics_userId_timestamp_idx" ON "performance_metrics"("userId", "timestamp");

-- CreateIndex
CREATE INDEX "performance_metrics_url_idx" ON "performance_metrics"("url");
