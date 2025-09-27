# PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
# 
# Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
# 
# This software is proprietary and confidential. It is provided solely for 
# evaluation purposes in connection with a coding challenge/technical assessment.
# 
# RESTRICTIONS:
# - NO COMMERCIAL USE
# - NO COPYING, MODIFICATION, OR DISTRIBUTION
# - NO DERIVATIVE WORKS
# - NO REVERSE ENGINEERING
# 
# By accessing this file, you agree to be bound by the terms of the LICENSE file.
# Any unauthorized use is strictly prohibited and may result in legal action.
#


# MarcoPolo Challenge - Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying MarcoPolo Challenge to production environments. The application is designed for serverless deployment on Vercel, but can also be deployed to other platforms.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Vercel Deployment](#vercel-deployment)
5. [Domain Configuration](#domain-configuration)
6. [SSL Configuration](#ssl-configuration)
7. [Environment Variables](#environment-variables)
8. [Monitoring Setup](#monitoring-setup)
9. [CI/CD Pipeline](#cicd-pipeline)
10. [Backup Strategy](#backup-strategy)
11. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Services

- **Vercel Account**: For hosting and deployment
- **PostgreSQL Database**: For data storage (Vercel Postgres, Supabase, or AWS RDS)
- **Redis Instance**: For caching (Upstash Redis or AWS ElastiCache)
- **Domain Name**: For custom domain (optional)
- **External Services**: OpenAI, SendGrid, Twilio accounts

### Required Tools

- **Node.js**: Version 18.17 or higher
- **npm**: Version 9.0 or higher
- **Git**: Latest version
- **Vercel CLI**: `npm install -g vercel`

## Environment Setup

### 1. Database Setup

#### Option A: Vercel Postgres (Recommended)

1. **Create Vercel Postgres Database**

   ```bash
   vercel storage create postgres --name marcopolo-db
   ```

2. **Get Connection String**

   ```bash
   vercel storage connect postgres marcopolo-db
   ```

3. **Run Migrations**
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

#### Option B: Supabase

1. **Create Supabase Project**

   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Get connection string from Settings > Database

2. **Configure Prisma**

   ```env
   DATABASE_URL="postgresql://postgres:[password]@[host]:5432/postgres"
   ```

3. **Run Migrations**
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

#### Option C: AWS RDS

1. **Create RDS Instance**

   - Go to AWS RDS Console
   - Create PostgreSQL instance
   - Configure security groups
   - Get connection details

2. **Configure Connection**
   ```env
   DATABASE_URL="postgresql://username:password@host:5432/database"
   ```

### 2. Redis Setup

#### Option A: Upstash Redis (Recommended)

1. **Create Upstash Account**

   - Go to [upstash.com](https://upstash.com)
   - Create Redis database
   - Get connection URL

2. **Configure Environment**
   ```env
   REDIS_URL="redis://default:password@host:port"
   ```

#### Option B: AWS ElastiCache

1. **Create ElastiCache Cluster**

   - Go to AWS ElastiCache Console
   - Create Redis cluster
   - Configure security groups

2. **Configure Connection**
   ```env
   REDIS_URL="redis://host:port"
   ```

## Database Setup

### 1. Schema Migration

```bash
# Generate Prisma client
npx prisma generate

# Deploy migrations to production
npx prisma migrate deploy

# Verify database connection
npx prisma db pull
```

### 2. Seed Data (Optional)

```bash
# Run seed script
npx prisma db seed
```

### 3. Database Indexes

Ensure proper indexes are created for performance:

```sql
-- Campaign queries
CREATE INDEX idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_created_at ON campaigns(created_at);

-- Analytics queries
CREATE INDEX idx_analytics_campaign_id ON campaign_metrics(campaign_id);
CREATE INDEX idx_analytics_updated_at ON campaign_metrics(updated_at);

-- User queries
CREATE INDEX idx_users_email ON users(email);
```

## Vercel Deployment

### 1. Connect Repository

1. **Import Project**

   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import from GitHub
   - Select your repository

2. **Configure Build Settings**
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": ".next",
     "installCommand": "npm install",
     "framework": "nextjs"
   }
   ```

### 2. Environment Variables

Set the following environment variables in Vercel:

```env
# Database
DATABASE_URL="postgresql://..."

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://your-domain.com"

# External Services
OPENAI_API_KEY="your-openai-key"
SENDGRID_API_KEY="your-sendgrid-key"
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"

# Redis
REDIS_URL="redis://..."

# Security
ENCRYPTION_MASTER_KEY="your-encryption-key"
SIMPLE_ENCRYPTION_KEY="your-simple-key"

# Monitoring
VERCEL_ANALYTICS_ID="your-analytics-id"
```

### 3. Deploy

```bash
# Deploy to production
vercel --prod

# Or use Vercel dashboard
# Push to main branch triggers automatic deployment
```

### 4. Vercel Configuration

Create `vercel.json` in project root:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/api/docs",
      "destination": "/api/docs"
    }
  ]
}
```

## Domain Configuration

### 1. Add Custom Domain

1. **Add Domain in Vercel**

   - Go to Project Settings > Domains
   - Add your domain
   - Follow DNS configuration instructions

2. **Configure DNS**

   ```
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com

   Type: A
   Name: @
   Value: 76.76.19.61
   ```

### 2. Domain Verification

```bash
# Verify domain configuration
vercel domains ls

# Check domain status
vercel domains inspect your-domain.com
```

## SSL Configuration

SSL certificates are automatically provisioned by Vercel:

1. **Automatic SSL**: Vercel automatically provides SSL certificates
2. **Certificate Validation**: Certificates are validated via DNS
3. **Renewal**: Certificates are automatically renewed
4. **Force HTTPS**: Redirect HTTP to HTTPS automatically

### Manual SSL Configuration (if needed)

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains; preload"
        }
      ]
    }
  ]
}
```

## Environment Variables

### Production Environment Variables

```env
# Application
NODE_ENV=production
NEXTAUTH_URL=https://your-domain.com

# Database
DATABASE_URL=postgresql://username:password@host:5432/database

# Authentication
NEXTAUTH_SECRET=your-32-character-secret-key

# External APIs
OPENAI_API_KEY=sk-your-openai-key
SENDGRID_API_KEY=SG.your-sendgrid-key
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token

# Redis
REDIS_URL=redis://username:password@host:port

# Security
ENCRYPTION_MASTER_KEY=your-64-character-encryption-key
SIMPLE_ENCRYPTION_KEY=your-32-character-simple-key

# Monitoring
VERCEL_ANALYTICS_ID=your-analytics-id
SENTRY_DSN=your-sentry-dsn

# Optional Services
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
PAGERDUTY_API_KEY=your-pagerduty-key
```

### Environment Variable Security

1. **Never commit secrets**: Use `.env.local` for local development
2. **Use Vercel Environment Variables**: Set secrets in Vercel dashboard
3. **Rotate keys regularly**: Change API keys periodically
4. **Use different keys per environment**: Separate dev/staging/prod keys

## Monitoring Setup

### 1. Vercel Analytics

```typescript
// src/app/layout.tsx
import { Analytics } from "@vercel/analytics/react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 2. Custom Monitoring

```typescript
// src/lib/monitoring.ts
export function trackEvent(event: string, properties?: Record<string, any>) {
  if (typeof window !== "undefined") {
    // Client-side tracking
    console.log("Event:", event, properties);
  } else {
    // Server-side tracking
    console.log("Server Event:", event, properties);
  }
}

export function trackError(error: Error, context?: Record<string, any>) {
  console.error("Error:", error.message, context);

  // Send to monitoring service
  if (process.env.SENTRY_DSN) {
    // Sentry integration
  }
}
```

### 3. Performance Monitoring

```typescript
// src/lib/performance.ts
export function measurePerformance(name: string, fn: () => Promise<any>) {
  return async (...args: any[]) => {
    const start = performance.now();
    try {
      const result = await fn(...args);
      const duration = performance.now() - start;

      console.log(`Performance: ${name} took ${duration}ms`);

      // Track slow operations
      if (duration > 1000) {
        console.warn(`Slow operation: ${name} took ${duration}ms`);
      }

      return result;
    } catch (error) {
      const duration = performance.now() - start;
      console.error(`Performance: ${name} failed after ${duration}ms`, error);
      throw error;
    }
  };
}
```

## CI/CD Pipeline

### 1. GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"

      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test
      - run: npm run test:e2e

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: "--prod"
```

### 2. Vercel Integration

1. **Connect GitHub**: Link GitHub repository to Vercel
2. **Automatic Deployments**: Push to main triggers deployment
3. **Preview Deployments**: Pull requests get preview deployments
4. **Branch Protection**: Protect main branch with required checks

### 3. Deployment Strategy

```bash
# Development
git checkout develop
git push origin develop
# → Deploys to staging environment

# Production
git checkout main
git merge develop
git push origin main
# → Deploys to production environment
```

## Backup Strategy

### 1. Database Backups

#### Vercel Postgres

```bash
# Automated backups (daily)
# Configure in Vercel dashboard
# Retention: 30 days
```

#### Manual Backups

```bash
# Create backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
psql $DATABASE_URL < backup_file.sql
```

### 2. File Storage Backups

```bash
# Backup uploaded files
# Vercel Blob provides automatic backups
# Configure retention policy
```

### 3. Configuration Backups

```bash
# Backup environment variables
vercel env pull .env.backup

# Backup Vercel configuration
vercel project ls > projects_backup.txt
```

### 4. Disaster Recovery

1. **RTO (Recovery Time Objective)**: 4 hours
2. **RPO (Recovery Point Objective)**: 1 hour
3. **Backup Frequency**: Daily automated backups
4. **Test Restores**: Monthly restore testing

## Troubleshooting

### Common Deployment Issues

#### 1. Build Failures

**Issue**: Build fails during deployment
**Solutions**:

```bash
# Check build logs
vercel logs

# Test build locally
npm run build

# Check environment variables
vercel env ls
```

#### 2. Database Connection Issues

**Issue**: Cannot connect to database
**Solutions**:

```bash
# Test database connection
npx prisma db pull

# Check connection string
echo $DATABASE_URL

# Verify database is accessible
psql $DATABASE_URL -c "SELECT 1;"
```

#### 3. Environment Variable Issues

**Issue**: Environment variables not available
**Solutions**:

```bash
# List environment variables
vercel env ls

# Pull environment variables
vercel env pull .env.local

# Check variable names and values
```

#### 4. Performance Issues

**Issue**: Slow response times
**Solutions**:

```bash
# Check function logs
vercel logs --follow

# Monitor performance
vercel analytics

# Optimize database queries
npx prisma studio
```

### Debugging Commands

```bash
# Check deployment status
vercel ls

# View function logs
vercel logs [deployment-url]

# Check environment
vercel env ls

# Test database connection
npx prisma db pull

# Run migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

### Monitoring Commands

```bash
# Check application health
curl https://your-domain.com/api/health

# Monitor performance
vercel analytics

# Check error rates
vercel logs --filter="error"

# Monitor database
npx prisma studio
```

### Rollback Procedures

```bash
# Rollback to previous deployment
vercel rollback [deployment-url]

# Rollback database migration
npx prisma migrate rollback

# Restore from backup
psql $DATABASE_URL < backup_file.sql
```

## Security Checklist

### Pre-Deployment Security

- [ ] Environment variables secured
- [ ] Database credentials rotated
- [ ] API keys updated
- [ ] SSL certificates valid
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] Authentication configured
- [ ] CORS policies set
- [ ] Error handling secure

### Post-Deployment Security

- [ ] Monitor for security alerts
- [ ] Regular security scans
- [ ] Update dependencies
- [ ] Monitor access logs
- [ ] Test backup procedures
- [ ] Verify SSL configuration
- [ ] Check performance metrics
- [ ] Monitor error rates

## Support

### Deployment Support

- **Documentation**: [https://docs.marcopolo-challenge.com](https://docs.marcopolo-challenge.com)
- **Vercel Support**: [https://vercel.com/support](https://vercel.com/support)
- **Community Forum**: [https://community.marcopolo-challenge.com](https://community.marcopolo-challenge.com)
- **Emergency Contact**: support@marcopolo-challenge.com

### Monitoring Resources

- **Status Page**: [https://status.marcopolo-challenge.com](https://status.marcopolo-challenge.com)
- **Uptime Monitoring**: [https://uptime.marcopolo-challenge.com](https://uptime.marcopolo-challenge.com)
- **Performance Dashboard**: [https://analytics.marcopolo-challenge.com](https://analytics.marcopolo-challenge.com)

---

_This deployment guide is regularly updated. For the latest version, visit our documentation website._
