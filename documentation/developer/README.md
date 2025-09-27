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

# MarcoPolo Challenge - Developer Documentation

## Overview

MarcoPolo Challenge is built with modern web technologies and follows industry best practices for scalability, security, and maintainability. This documentation provides comprehensive information for developers working on the platform.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Development Environment](#development-environment)
4. [Project Structure](#project-structure)
5. [API Development](#api-development)
6. [Database Schema](#database-schema)
7. [Authentication & Authorization](#authentication--authorization)
8. [Security Implementation](#security-implementation)
9. [Testing](#testing)
10. [Deployment](#deployment)
11. [Contributing](#contributing)

## Architecture Overview

### System Architecture

MarcoPolo Challenge follows a modern microservices-inspired architecture with the following key components:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Gateway   │    │   Services      │
│   (Next.js)     │◄──►│   (Next.js)     │◄──►│   (Node.js)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   CDN           │    │   Load Balancer  │    │   Database      │
│   (Vercel)      │    │   (Vercel)       │    │   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   External      │
                       │   Services       │
                       │   (Redis, etc.)  │
                       └─────────────────┘
```

### Key Architectural Principles

- **Serverless First**: Built for serverless deployment on Vercel
- **API-First**: All functionality exposed through RESTful APIs
- **Security by Design**: Security considerations built into every layer
- **Scalability**: Designed to handle high traffic and large datasets
- **Maintainability**: Clean code structure and comprehensive documentation

## Technology Stack

### Frontend

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + Custom Components
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend

- **Runtime**: Node.js
- **Framework**: Next.js API Routes
- **Language**: TypeScript
- **Authentication**: NextAuth.js
- **Database ORM**: Prisma
- **Validation**: Zod
- **Caching**: Redis
- **File Storage**: Vercel Blob (or AWS S3)

### Database

- **Primary Database**: PostgreSQL
- **Caching**: Redis
- **Search**: PostgreSQL Full-Text Search
- **Migrations**: Prisma Migrate

### Infrastructure

- **Hosting**: Vercel
- **CDN**: Vercel Edge Network
- **Monitoring**: Vercel Analytics + Custom monitoring
- **CI/CD**: GitHub Actions
- **Domain**: Custom domain with SSL

### External Services

- **Email**: SendGrid / Resend
- **SMS**: Twilio
- **Push Notifications**: Firebase Cloud Messaging
- **AI**: OpenAI GPT-4
- **Analytics**: Custom analytics + Google Analytics

## Development Environment

### Prerequisites

- **Node.js**: Version 18.17 or higher
- **npm**: Version 9.0 or higher
- **PostgreSQL**: Version 14 or higher
- **Redis**: Version 6.0 or higher (optional for development)
- **Git**: Latest version

### Setup Instructions

1. **Clone the Repository**

   ```bash
   git clone https://github.com/marcopolo-challenge/marcopolo-challenge.git
   cd marcopolo-challenge
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**

   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your configuration:

   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/marcopolo_dev"

   # NextAuth
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"

   # External Services
   OPENAI_API_KEY="your-openai-key"
   SENDGRID_API_KEY="your-sendgrid-key"
   TWILIO_ACCOUNT_SID="your-twilio-sid"
   TWILIO_AUTH_TOKEN="your-twilio-token"

   # Redis (optional)
   REDIS_URL="redis://localhost:6379"
   ```

4. **Database Setup**

   ```bash
   # Generate Prisma client
   npx prisma generate

   # Run database migrations
   npx prisma migrate dev

   # Seed database (optional)
   npx prisma db seed
   ```

5. **Start Development Server**

   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3000`

### Development Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server
npm run lint            # Run ESLint
npm run type-check      # Run TypeScript type checking

# Database
npm run db:generate     # Generate Prisma client
npm run db:migrate      # Run database migrations
npm run db:seed         # Seed database
npm run db:studio       # Open Prisma Studio

# Testing
npm run test            # Run unit tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage
npm run test:e2e        # Run end-to-end tests

# Analysis
npm run analyze         # Analyze bundle size
npm run analyze:server  # Analyze server bundle
npm run analyze:browser # Analyze browser bundle
```

## Project Structure

```
marcopolo-challenge/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication routes
│   │   ├── (dashboard)/       # Dashboard routes
│   │   ├── api/               # API routes
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   ├── campaigns/     # Campaign management
│   │   │   ├── analytics/     # Analytics endpoints
│   │   │   ├── ai/            # AI assistant endpoints
│   │   │   └── data-sources/  # Data source management
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── ui/                # Reusable UI components
│   │   ├── forms/             # Form components
│   │   ├── charts/            # Chart components
│   │   └── layout/            # Layout components
│   ├── lib/                   # Utility libraries
│   │   ├── auth.ts            # Authentication utilities
│   │   ├── db.ts              # Database utilities
│   │   ├── validations/       # Validation schemas
│   │   ├── security/          # Security utilities
│   │   └── utils.ts           # General utilities
│   ├── hooks/                 # Custom React hooks
│   └── types/                 # TypeScript type definitions
├── prisma/                    # Database schema and migrations
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── public/                    # Static assets
├── documentation/            # Documentation files
├── __tests__/                # Test files
├── e2e/                      # End-to-end tests
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore rules
├── next.config.js            # Next.js configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── tsconfig.json             # TypeScript configuration
├── jest.config.js            # Jest configuration
├── playwright.config.ts      # Playwright configuration
└── package.json               # Dependencies and scripts
```

### Key Directories

#### `/src/app`

Contains all Next.js App Router pages and API routes. Organized by feature with route groups for better organization.

#### `/src/components`

Reusable React components organized by type:

- `ui/`: Basic UI components (buttons, inputs, etc.)
- `forms/`: Form-specific components
- `charts/`: Data visualization components
- `layout/`: Layout and navigation components

#### `/src/lib`

Utility libraries and configurations:

- `auth.ts`: NextAuth.js configuration
- `db.ts`: Prisma database client
- `validations/`: Zod validation schemas
- `security/`: Security utilities and middleware

#### `/prisma`

Database-related files:

- `schema.prisma`: Database schema definition
- `migrations/`: Database migration files

## API Development

### API Route Structure

API routes follow Next.js App Router conventions:

```
src/app/api/
├── auth/
│   ├── signin/route.ts        # POST /api/auth/signin
│   ├── signup/route.ts        # POST /api/auth/signup
│   └── callback/route.ts     # GET /api/auth/callback
├── campaigns/
│   ├── route.ts              # GET, POST /api/campaigns
│   ├── [id]/route.ts         # GET, PUT, DELETE /api/campaigns/[id]
│   └── generate/route.ts     # POST /api/campaigns/generate
├── analytics/
│   ├── route.ts              # GET /api/analytics
│   └── performance/route.ts  # GET /api/analytics/performance
└── ai/
    └── chat/route.ts         # POST /api/ai/chat
```

### API Route Example

```typescript
// src/app/api/campaigns/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { campaignCreateSchema } from "@/lib/validations";
import { validateRequestBody } from "@/lib/validations/utils";
import { handleCors } from "@/lib/security/cors";
import { checkRateLimit } from "@/lib/security/rate-limiting";
import { rateLimitConfigs } from "@/lib/security/rate-limiting";

export async function GET(request: NextRequest) {
  try {
    // Handle CORS
    const corsHeaders = handleCors(request);

    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: corsHeaders }
      );
    }

    // Check rate limiting
    const rateLimit = checkRateLimit(request, rateLimitConfigs.api);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded", retryAfter: rateLimit.retryAfter },
        { status: 429, headers: corsHeaders }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const status = searchParams.get("status");
    const channel = searchParams.get("channel");

    // Build where clause
    const where: any = {
      userId: session.user.id,
    };

    if (status) {
      where.status = status;
    }

    if (channel) {
      where.channels = {
        has: channel,
      };
    }

    // Fetch campaigns
    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          metrics: true,
        },
      }),
      prisma.campaign.count({ where }),
    ]);

    // Return response
    return NextResponse.json(
      {
        campaigns,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Handle CORS
    const corsHeaders = handleCors(request);

    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: corsHeaders }
      );
    }

    // Check rate limiting
    const rateLimit = checkRateLimit(request, rateLimitConfigs.campaign);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded", retryAfter: rateLimit.retryAfter },
        { status: 429, headers: corsHeaders }
      );
    }

    // Validate request body
    const body = await request.json();
    const validation = validateRequestBody(campaignCreateSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation error", details: validation.errors },
        { status: 400, headers: corsHeaders }
      );
    }

    // Create campaign
    const campaign = await prisma.campaign.create({
      data: {
        ...validation.data,
        userId: session.user.id,
        status: "draft",
      },
      include: {
        metrics: true,
      },
    });

    // Return response
    return NextResponse.json(campaign, {
      status: 201,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("Error creating campaign:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

### API Best Practices

#### Error Handling

- Use appropriate HTTP status codes
- Provide detailed error messages for debugging
- Log errors for monitoring
- Never expose sensitive information in error responses

#### Validation

- Validate all input data using Zod schemas
- Sanitize user inputs to prevent injection attacks
- Use TypeScript for type safety
- Implement proper error handling for validation failures

#### Security

- Implement authentication and authorization
- Use rate limiting to prevent abuse
- Apply CORS policies
- Include security headers
- Validate and sanitize all inputs

#### Performance

- Use database indexes for efficient queries
- Implement pagination for large datasets
- Cache frequently accessed data
- Optimize database queries
- Use connection pooling

## Database Schema

### Core Entities

#### Users

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  image     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  campaigns           Campaign[]
  dataSources         DataSource[]
  analyticsCache      AnalyticsCache[]
  performanceMetrics  PerformanceMetric[]
  performanceAlerts   PerformanceAlert[]

  @@map("users")
}
```

#### Campaigns

```prisma
model Campaign {
  id          String   @id @default(cuid())
  name        String
  description String?
  channels    String[] // ["email", "sms", "push", "whatsapp"]
  status      CampaignStatus @default(DRAFT)
  targetAudience Json?
  budget      Json?
  schedule    Json?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  metrics     CampaignMetrics?

  @@map("campaigns")
}

enum CampaignStatus {
  DRAFT
  SCHEDULED
  ACTIVE
  PAUSED
  COMPLETED
  CANCELLED
}
```

#### Analytics

```prisma
model CampaignMetrics {
  id           String   @id @default(cuid())
  impressions  Int      @default(0)
  clicks       Int      @default(0)
  conversions  Int      @default(0)
  revenue      Float    @default(0)
  engagement   Float    @default(0)
  updatedAt    DateTime @updatedAt

  // Relations
  campaignId   String   @unique
  campaign     Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)

  @@map("campaign_metrics")
}
```

### Database Best Practices

#### Indexing

- Create indexes on frequently queried columns
- Use composite indexes for multi-column queries
- Monitor query performance and add indexes as needed

#### Migrations

- Use Prisma Migrate for schema changes
- Test migrations on staging before production
- Always backup data before major migrations
- Use descriptive migration names

#### Relationships

- Use proper foreign key constraints
- Implement cascade deletes where appropriate
- Use junction tables for many-to-many relationships
- Consider data integrity and referential integrity

## Authentication & Authorization

### NextAuth.js Configuration

```typescript
// src/lib/auth.ts
import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./db";
import { verifyPassword } from "./security/encryption";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          return null;
        }

        const isValid = await verifyPassword(
          credentials.password,
          user.password
        );

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    signUp: "/auth/signup",
  },
};
```

### Authorization Middleware

```typescript
// src/lib/auth-middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

export async function requireAuth(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return session;
}

export async function requireRole(request: NextRequest, roles: string[]) {
  const session = await requireAuth(request);

  if (session instanceof NextResponse) {
    return session;
  }

  // Check user role (implement based on your role system)
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!user || !roles.includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return session;
}
```

## Security Implementation

### Input Validation

```typescript
// src/lib/validations/schemas.ts
import { z } from "zod";

export const campaignCreateSchema = z.object({
  name: z.string().min(1, "Campaign name is required").max(200),
  description: z.string().max(1000).optional(),
  channels: z.array(z.enum(["email", "sms", "push", "whatsapp"])).min(1),
  targetAudience: z
    .object({
      demographics: z
        .object({
          ageRange: z
            .tuple([z.number().min(13), z.number().max(100)])
            .optional(),
          gender: z.enum(["male", "female", "other", "all"]).optional(),
          location: z.string().max(100).optional(),
        })
        .optional(),
      interests: z.array(z.string().max(50)).max(20).optional(),
      behaviors: z.array(z.string().max(50)).max(20).optional(),
    })
    .optional(),
  budget: z
    .object({
      total: z.number().min(0).max(1000000),
      daily: z.number().min(0).max(100000).optional(),
    })
    .optional(),
  schedule: z
    .object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      timezone: z.string().max(50).optional(),
    })
    .optional(),
});
```

### Security Headers

```typescript
// src/lib/security/headers.ts
import { NextResponse } from "next/server";

export function applySecurityHeaders(response: NextResponse) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
  );

  return response;
}
```

### Rate Limiting

```typescript
// src/lib/security/rate-limiting.ts
import { NextRequest } from "next/server";

const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  request: NextRequest,
  limit: number,
  windowMs: number = 15 * 60 * 1000
) {
  const ip = request.ip || "unknown";
  const now = Date.now();
  const key = `rate_limit:${ip}`;

  const current = rateLimitStore.get(key);

  if (!current || current.resetTime < now) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.ceil((current.resetTime - now) / 1000),
    };
  }

  current.count++;
  return { allowed: true, remaining: limit - current.count };
}
```

## Testing

### Unit Testing with Jest

```typescript
// __tests__/lib/validations.test.ts
import { validateData, campaignCreateSchema } from "@/lib/validations";

describe("Campaign Validation", () => {
  it("should validate a valid campaign", () => {
    const validCampaign = {
      name: "Test Campaign",
      channels: ["email"],
      targetAudience: {
        demographics: {
          ageRange: [25, 45],
          gender: "all",
        },
      },
    };

    const result = validateData(campaignCreateSchema, validCampaign);
    expect(result.success).toBe(true);
    expect(result.data).toEqual(validCampaign);
  });

  it("should reject invalid campaign data", () => {
    const invalidCampaign = {
      name: "", // Empty name
      channels: [], // Empty channels
    };

    const result = validateData(campaignCreateSchema, invalidCampaign);
    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
  });
});
```

### Integration Testing

```typescript
// __tests__/api/campaigns.test.ts
import { createMocks } from "node-mocks-http";
import handler from "@/app/api/campaigns/route";

describe("/api/campaigns", () => {
  it("should create a new campaign", async () => {
    const { req, res } = createMocks({
      method: "POST",
      body: {
        name: "Test Campaign",
        channels: ["email"],
      },
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(201);
    const data = JSON.parse(res._getData());
    expect(data.name).toBe("Test Campaign");
  });
});
```

### End-to-End Testing with Playwright

```typescript
// e2e/campaigns.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Campaign Management", () => {
  test("should create a new campaign", async ({ page }) => {
    await page.goto("/campaigns");

    await page.click('button[data-testid="create-campaign"]');

    await page.fill('input[name="name"]', "Test Campaign");
    await page.selectOption('select[name="channels"]', "email");

    await page.click('button[type="submit"]');

    await expect(page.locator("text=Test Campaign")).toBeVisible();
  });
});
```

## Deployment

### Vercel Deployment

1. **Connect Repository**

   - Connect your GitHub repository to Vercel
   - Configure build settings
   - Set environment variables

2. **Environment Variables**

   ```env
   DATABASE_URL=postgresql://...
   NEXTAUTH_SECRET=your-secret
   NEXTAUTH_URL=https://your-domain.com
   OPENAI_API_KEY=your-key
   ```

3. **Build Configuration**
   ```json
   // vercel.json
   {
     "buildCommand": "npm run build",
     "outputDirectory": ".next",
     "framework": "nextjs",
     "functions": {
       "src/app/api/**/*.ts": {
         "maxDuration": 30
       }
     }
   }
   ```

### Database Migration

```bash
# Production migration
npx prisma migrate deploy

# Generate client
npx prisma generate
```

### Monitoring

- **Vercel Analytics**: Built-in performance monitoring
- **Custom Metrics**: Application-specific metrics
- **Error Tracking**: Error logging and alerting
- **Performance Monitoring**: Response time and throughput tracking

## Contributing

### Development Workflow

1. **Fork Repository**: Create a fork of the main repository
2. **Create Branch**: Create a feature branch from `main`
3. **Make Changes**: Implement your changes with tests
4. **Run Tests**: Ensure all tests pass
5. **Submit PR**: Create a pull request with detailed description

### Code Standards

- **TypeScript**: Use TypeScript for all new code
- **ESLint**: Follow ESLint configuration
- **Prettier**: Use Prettier for code formatting
- **Testing**: Write tests for new features
- **Documentation**: Update documentation as needed

### Pull Request Process

1. **Description**: Provide clear description of changes
2. **Tests**: Include tests for new functionality
3. **Documentation**: Update relevant documentation
4. **Review**: Address review feedback
5. **Merge**: Merge after approval

### Commit Convention

Use conventional commits:

```
feat: add new campaign creation feature
fix: resolve authentication issue
docs: update API documentation
test: add unit tests for validation
refactor: improve error handling
```

---

_This developer documentation is regularly updated. For the latest version, visit our documentation website._
