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

# MarcoPolo Challenge - Production Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the MarcoPolo Challenge application to production. It covers all aspects of production deployment including infrastructure setup, configuration, monitoring, and maintenance.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Infrastructure Setup](#infrastructure-setup)
3. [Environment Configuration](#environment-configuration)
4. [Database Setup](#database-setup)
5. [Application Deployment](#application-deployment)
6. [Domain and SSL Configuration](#domain-and-ssl-configuration)
7. [Monitoring Setup](#monitoring-setup)
8. [Security Configuration](#security-configuration)
9. [Backup Configuration](#backup-configuration)
10. [Post-Deployment Verification](#post-deployment-verification)
11. [Maintenance Procedures](#maintenance-procedures)

## Prerequisites

### Required Accounts and Services

- **Vercel Account**: For application hosting
- **PostgreSQL Database**: For production database
- **Redis Instance**: For caching and sessions
- **Domain Name**: For custom domain
- **SSL Certificate**: For HTTPS (provided by Vercel)
- **Monitoring Service**: Sentry, DataDog, or similar
- **Email Service**: SendGrid, Mailgun, or similar
- **SMS Service**: Twilio or similar
- **Cloud Storage**: AWS S3, Google Cloud Storage, or similar

### Required Tools

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **Git**: For version control
- **Vercel CLI**: For deployment management
- **PostgreSQL Client**: For database management

### Team Access

- **Development Team**: Code access and deployment permissions
- **Operations Team**: Infrastructure and monitoring access
- **Security Team**: Security configuration and monitoring
- **DevOps Team**: CI/CD pipeline and automation

## Infrastructure Setup

### Vercel Project Setup

1. **Create Vercel Project**

   ```bash
   # Install Vercel CLI
   npm install -g vercel

   # Login to Vercel
   vercel login

   # Create project
   vercel --prod
   ```

2. **Configure Project Settings**

   - Set project name: `marcopolo-challenge`
   - Set framework: `Next.js`
   - Set build command: `npm run build`
   - Set output directory: `.next`
   - Set install command: `npm install`

3. **Configure Environment Variables**
   - Go to Vercel Dashboard → Project Settings → Environment Variables
   - Add all production environment variables
   - Set environment scope to "Production"

### Database Infrastructure

1. **PostgreSQL Setup**

   - Choose managed PostgreSQL service (AWS RDS, Google Cloud SQL, etc.)
   - Configure instance specifications:
     - **CPU**: 2-4 cores
     - **Memory**: 8-16 GB RAM
     - **Storage**: 100-500 GB SSD
     - **Backup**: Automated daily backups
     - **Monitoring**: Enabled

2. **Redis Setup**
   - Choose managed Redis service (AWS ElastiCache, Google Cloud Memorystore, etc.)
   - Configure instance specifications:
     - **Memory**: 2-8 GB
     - **Network**: VPC with security groups
     - **Backup**: Automated snapshots
     - **Monitoring**: Enabled

### External Services

1. **Email Service Configuration**

   - Set up SendGrid account
   - Configure domain authentication
   - Set up API keys
   - Configure webhook endpoints

2. **SMS Service Configuration**

   - Set up Twilio account
   - Purchase phone number
   - Configure webhook endpoints
   - Set up API credentials

3. **AI Service Configuration**
   - Set up OpenAI account
   - Configure API keys
   - Set up usage limits
   - Configure monitoring

## Environment Configuration

### Production Environment Variables

Create a comprehensive environment configuration:

```bash
# Database
DATABASE_URL="postgresql://username:password@host:port/database"

# NextAuth.js
NEXTAUTH_SECRET="your-production-secret-key-min-32-chars"
NEXTAUTH_URL="https://your-domain.com"

# OAuth Providers
GOOGLE_CLIENT_ID="your-production-google-client-id"
GOOGLE_CLIENT_SECRET="your-production-google-client-secret"
GITHUB_CLIENT_ID="your-production-github-client-id"
GITHUB_CLIENT_SECRET="your-production-github-client-secret"

# AI Service
OPENAI_API_KEY="your-production-openai-api-key"

# Email Service
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASS="your-sendgrid-api-key"

# SMS Service
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="your-twilio-phone-number"

# Redis
REDIS_URL="redis://username:password@host:port"

# Monitoring
SENTRY_DSN="your-sentry-dsn"
VERCEL_ANALYTICS_ID="your-vercel-analytics-id"

# Security
ENCRYPTION_MASTER_KEY="your-encryption-master-key-32-chars"
ALLOWED_ORIGINS="https://your-domain.com,https://www.your-domain.com"

# Performance Monitoring
PERFORMANCE_MONITORING_ENABLED="true"
PERFORMANCE_ALERT_THRESHOLD="2000"

# Security Monitoring
SECURITY_MONITORING_ENABLED="true"
SECURITY_ALERT_EMAIL="security@your-domain.com"
SLACK_WEBHOOK_URL="your-slack-webhook-url"
PAGERDUTY_API_KEY="your-pagerduty-api-key"
```

### Environment Validation

Create a validation script to ensure all required environment variables are set:

```typescript
// scripts/validate-env.ts
const requiredEnvVars = [
  "DATABASE_URL",
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
  "OPENAI_API_KEY",
  "REDIS_URL",
  "ENCRYPTION_MASTER_KEY",
];

const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0) {
  console.error("Missing required environment variables:", missingVars);
  process.exit(1);
}

console.log("All required environment variables are set");
```

## Database Setup

### Production Database Migration

1. **Run Database Migrations**

   ```bash
   # Generate Prisma client
   npx prisma generate

   # Run migrations
   npx prisma migrate deploy

   # Verify database connection
   npx prisma db pull --print
   ```

2. **Seed Production Data**

   ```bash
   # Run production seed script
   npx prisma db seed
   ```

3. **Create Database Indexes**
   ```sql
   -- Performance indexes
   CREATE INDEX CONCURRENTLY idx_campaigns_user_id ON campaigns(user_id);
   CREATE INDEX CONCURRENTLY idx_campaigns_status ON campaigns(status);
   CREATE INDEX CONCURRENTLY idx_analytics_date ON analytics(date);
   CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
   ```

### Database Monitoring

1. **Set up Database Monitoring**

   - Configure connection pooling
   - Set up query performance monitoring
   - Configure slow query logging
   - Set up backup monitoring

2. **Database Security**
   - Enable SSL connections
   - Configure firewall rules
   - Set up access controls
   - Enable audit logging

## Application Deployment

### Automated Deployment

1. **GitHub Actions Setup**

   - Configure repository secrets
   - Set up deployment workflow
   - Configure environment protection
   - Set up approval workflows

2. **Deployment Process**

   ```bash
   # Trigger deployment
   git push origin main

   # Monitor deployment
   vercel logs --follow

   # Verify deployment
   curl -f https://your-domain.com/api/health
   ```

### Manual Deployment

1. **Build Application**

   ```bash
   # Install dependencies
   npm install

   # Run type checking
   npm run type-check

   # Run tests
   npm run test:all

   # Build application
   npm run build
   ```

2. **Deploy to Vercel**

   ```bash
   # Deploy to production
   vercel --prod

   # Verify deployment
   vercel ls
   ```

## Domain and SSL Configuration

### Custom Domain Setup

1. **Add Domain to Vercel**

   - Go to Vercel Dashboard → Project Settings → Domains
   - Add your custom domain
   - Configure DNS records as instructed

2. **DNS Configuration**

   ```
   Type: A
   Name: @
   Value: 76.76.19.61

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

3. **SSL Certificate**
   - Vercel automatically provisions SSL certificates
   - Enable "Force HTTPS" in project settings
   - Configure HSTS headers

### Domain Verification

1. **Test Domain Configuration**

   ```bash
   # Test DNS resolution
   nslookup your-domain.com

   # Test SSL certificate
   openssl s_client -connect your-domain.com:443

   # Test HTTPS redirect
   curl -I http://your-domain.com
   ```

## Monitoring Setup

### Application Monitoring

1. **Sentry Configuration**

   ```typescript
   // lib/sentry.ts
   import * as Sentry from "@sentry/nextjs";

   Sentry.init({
     dsn: process.env.SENTRY_DSN,
     environment: process.env.NODE_ENV,
     tracesSampleRate: 0.1,
     debug: false,
   });
   ```

2. **Performance Monitoring**
   - Set up Vercel Analytics
   - Configure custom performance metrics
   - Set up alerting thresholds
   - Monitor Core Web Vitals

### Infrastructure Monitoring

1. **Database Monitoring**

   - Set up connection monitoring
   - Configure query performance alerts
   - Monitor disk usage
   - Set up backup verification

2. **Redis Monitoring**
   - Monitor memory usage
   - Track connection count
   - Monitor hit/miss ratios
   - Set up performance alerts

## Security Configuration

### Security Headers

Configure security headers in `next.config.js`:

```javascript
async headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains; preload",
        },
        {
          key: "Content-Security-Policy",
          value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;",
        },
        {
          key: "X-Frame-Options",
          value: "DENY",
        },
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
      ],
    },
  ];
}
```

### Security Monitoring

1. **Set up Security Alerts**

   - Configure failed login monitoring
   - Set up suspicious activity detection
   - Monitor API usage patterns
   - Configure security event logging

2. **Access Control**
   - Implement rate limiting
   - Configure IP whitelisting
   - Set up user access controls
   - Monitor admin activities

## Backup Configuration

### Automated Backups

1. **Database Backups**

   - Configure automated daily backups
   - Set up point-in-time recovery
   - Test backup restoration
   - Monitor backup success

2. **Application Backups**
   - Set up code repository backups
   - Configure environment backup
   - Set up configuration backup
   - Test disaster recovery procedures

### Backup Verification

1. **Regular Testing**
   - Test backup restoration monthly
   - Verify backup integrity
   - Document restoration procedures
   - Update backup procedures

## Post-Deployment Verification

### Health Checks

1. **Application Health**

   ```bash
   # Test health endpoint
   curl -f https://your-domain.com/api/health

   # Test detailed health check
   curl -X POST https://your-domain.com/api/health
   ```

2. **Functional Testing**
   - Test user authentication
   - Test campaign creation
   - Test analytics functionality
   - Test API endpoints

### Performance Testing

1. **Load Testing**

   - Test application under load
   - Monitor response times
   - Test database performance
   - Verify caching effectiveness

2. **Security Testing**
   - Run security scans
   - Test authentication flows
   - Verify data encryption
   - Test API security

## Maintenance Procedures

### Regular Maintenance

1. **Weekly Tasks**

   - Review system performance
   - Check security alerts
   - Monitor backup status
   - Update documentation

2. **Monthly Tasks**

   - Review security logs
   - Update dependencies
   - Test disaster recovery
   - Review capacity planning

3. **Quarterly Tasks**
   - Security audit
   - Performance review
   - Disaster recovery drill
   - Update procedures

### Emergency Procedures

1. **Incident Response**

   - Follow incident response plan
   - Escalate critical issues
   - Communicate with stakeholders
   - Document lessons learned

2. **Rollback Procedures**
   - Prepare rollback plan
   - Test rollback procedures
   - Document rollback steps
   - Train team on rollback

---

_This deployment guide is regularly updated. For the latest version, contact the DevOps team._
