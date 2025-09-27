-- CreateTable
CREATE TABLE "performance_alerts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "metric" TEXT NOT NULL,
    "condition" TEXT NOT NULL,
    "threshold" REAL NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastTriggered" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "performance_alerts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "performance_alerts_userId_idx" ON "performance_alerts"("userId");

-- CreateIndex
CREATE INDEX "performance_alerts_isActive_idx" ON "performance_alerts"("isActive");

-- CreateIndex
CREATE INDEX "performance_alerts_userId_isActive_idx" ON "performance_alerts"("userId", "isActive");
