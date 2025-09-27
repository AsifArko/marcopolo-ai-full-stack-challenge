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

# MarcoPolo Challenge API Documentation

## Overview

The MarcoPolo Challenge API provides comprehensive endpoints for managing multi-channel marketing campaigns, analytics, AI assistance, and data source integrations. This RESTful API is built with Next.js and follows industry best practices for security, performance, and scalability.

## Base URL

- **Production**: `https://api.marcopolo-challenge.com/v1`
- **Staging**: `https://staging-api.marcopolo-challenge.com/v1`
- **Development**: `http://localhost:3000/api`

## Authentication

All API endpoints require authentication using NextAuth.js with JWT tokens. Include the token in the Authorization header:

```bash
Authorization: Bearer <your-jwt-token>
```

### Getting Started

1. **Register a new account**:

   ```bash
   POST /auth/signup
   Content-Type: application/json

   {
     "email": "user@example.com",
     "password": "SecurePassword123!",
     "confirmPassword": "SecurePassword123!",
     "name": "John Doe"
   }
   ```

2. **Sign in to get your token**:

   ```bash
   POST /auth/signin
   Content-Type: application/json

   {
     "email": "user@example.com",
     "password": "SecurePassword123!"
   }
   ```

3. **Use the token in subsequent requests**:
   ```bash
   GET /campaigns
   Authorization: Bearer <your-jwt-token>
   ```

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **AI Chat**: 10 requests per minute
- **File Upload**: 5 requests per minute
- **Analytics**: 30 requests per minute
- **Campaign Creation**: 10 requests per hour

Rate limit information is included in response headers:

- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Requests remaining in current window
- `X-RateLimit-Reset`: Time when the rate limit resets

## Error Handling

The API uses standard HTTP status codes and returns detailed error information:

### Error Response Format

```json
{
  "error": "Validation Error",
  "message": "Invalid input data",
  "details": {
    "email": ["Invalid email format"],
    "password": ["Password must be at least 8 characters"]
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Common Status Codes

- `200` - Success
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity
- `429` - Too Many Requests
- `500` - Internal Server Error

## API Endpoints

### Authentication

#### POST /auth/signin

Authenticate user with email and password.

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response**:

```json
{
  "user": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "name": "John Doe",
    "image": "https://example.com/avatar.jpg",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2024-01-15T22:30:00Z"
}
```

#### POST /auth/signup

Register a new user account.

**Request Body**:

```json
{
  "email": "newuser@example.com",
  "password": "SecurePassword123!",
  "confirmPassword": "SecurePassword123!",
  "name": "John Doe"
}
```

### Campaigns

#### GET /campaigns

Retrieve a list of campaigns for the authenticated user.

**Query Parameters**:

- `page` (integer): Page number for pagination (default: 1)
- `limit` (integer): Number of campaigns per page (default: 20, max: 100)
- `status` (string): Filter by campaign status (`draft`, `active`, `paused`, `completed`, `cancelled`)
- `channel` (string): Filter by channel type (`email`, `sms`, `push`, `whatsapp`)

**Response**:

```json
{
  "campaigns": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Summer Sale Campaign",
      "description": "Promote summer sale with 20% discount",
      "channels": ["email", "sms"],
      "status": "active",
      "targetAudience": {
        "demographics": {
          "ageRange": [25, 45],
          "gender": "all",
          "location": "United States"
        },
        "interests": ["fashion", "shopping"]
      },
      "budget": {
        "total": 5000,
        "daily": 500
      },
      "schedule": {
        "startDate": "2024-06-01T00:00:00Z",
        "endDate": "2024-06-30T23:59:59Z",
        "timezone": "America/New_York"
      },
      "metrics": {
        "impressions": 15000,
        "clicks": 750,
        "conversions": 45,
        "revenue": 2250.0,
        "engagement": 5.0
      },
      "createdAt": "2024-05-15T10:00:00Z",
      "updatedAt": "2024-06-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### POST /campaigns

Create a new marketing campaign.

**Request Body**:

```json
{
  "name": "Summer Sale Campaign",
  "description": "Promote summer sale with 20% discount",
  "channels": ["email", "sms"],
  "targetAudience": {
    "demographics": {
      "ageRange": [25, 45],
      "gender": "all",
      "location": "United States"
    },
    "interests": ["fashion", "shopping"]
  },
  "budget": {
    "total": 5000,
    "daily": 500
  },
  "schedule": {
    "startDate": "2024-06-01T00:00:00Z",
    "endDate": "2024-06-30T23:59:59Z",
    "timezone": "America/New_York"
  }
}
```

#### GET /campaigns/{id}

Retrieve a specific campaign by ID.

#### PUT /campaigns/{id}

Update an existing campaign.

#### DELETE /campaigns/{id}

Delete a campaign.

#### POST /campaigns/generate

Use AI to generate campaign content and strategy.

**Request Body**:

```json
{
  "objective": "Increase sales for summer collection",
  "targetAudience": "Young adults aged 18-35 interested in fashion",
  "budget": 3000,
  "channels": ["email", "social_media"],
  "tone": "casual",
  "duration": "2 weeks"
}
```

**Response**:

```json
{
  "campaign": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Summer Collection Launch",
    "description": "AI-generated campaign for summer collection",
    "channels": ["email", "social_media"],
    "status": "draft",
    "targetAudience": {
      "demographics": {
        "ageRange": [18, 35],
        "gender": "all"
      },
      "interests": ["fashion", "summer", "shopping"]
    },
    "budget": {
      "total": 3000,
      "daily": 300
    }
  },
  "suggestions": [
    "Consider A/B testing different subject lines",
    "Use personalized product recommendations",
    "Include social proof and customer testimonials"
  ],
  "insights": [
    "Target audience shows high engagement with visual content",
    "Best performing time slots are 10-11 AM and 7-8 PM",
    "Email campaigns perform 40% better than social media for this demographic"
  ]
}
```

### Analytics

#### GET /analytics

Retrieve analytics data for campaigns.

**Query Parameters**:

- `campaignId` (string): Filter by campaign ID
- `startDate` (string): Start date for analytics period (ISO 8601)
- `endDate` (string): End date for analytics period (ISO 8601)
- `metrics` (string): Comma-separated list of metrics (`impressions`, `clicks`, `conversions`, `revenue`, `engagement`)
- `aggregation` (string): Data aggregation level (`hourly`, `daily`, `weekly`, `monthly`)

**Response**:

```json
{
  "data": [
    {
      "timestamp": "2024-06-01T00:00:00Z",
      "metrics": {
        "impressions": 1000,
        "clicks": 50,
        "conversions": 5,
        "revenue": 250.0,
        "engagement": 5.0
      }
    }
  ],
  "summary": {
    "totalImpressions": 30000,
    "totalClicks": 1500,
    "totalConversions": 150,
    "totalRevenue": 7500.0,
    "averageEngagement": 5.0
  },
  "period": {
    "startDate": "2024-06-01T00:00:00Z",
    "endDate": "2024-06-30T23:59:59Z"
  }
}
```

### AI Assistant

#### POST /ai/chat

Interact with the AI assistant for campaign help and suggestions.

**Request Body**:

```json
{
  "message": "How can I improve my email campaign open rates?",
  "context": {
    "campaignId": "123e4567-e89b-12d3-a456-426614174000",
    "userId": "user123"
  }
}
```

**Response**:

```json
{
  "message": "Here are several strategies to improve your email campaign open rates:\n\n1. **Optimize Subject Lines**: Use compelling, personalized subject lines that create urgency or curiosity.\n2. **Send Time Optimization**: Test different send times to find when your audience is most active.\n3. **List Segmentation**: Segment your audience based on behavior, demographics, or preferences.\n4. **A/B Testing**: Test different subject lines, send times, and content formats.\n5. **Clean Your List**: Remove inactive subscribers to improve deliverability.",
  "suggestions": [
    "Try subject lines with emojis",
    "Use the recipient's first name",
    "Create urgency with limited-time offers",
    "Test sending on different days of the week"
  ],
  "metadata": {
    "responseTime": 1.2,
    "confidence": 0.95,
    "sources": ["email_marketing_best_practices", "campaign_analytics"]
  }
}
```

### Data Sources

#### GET /data-sources

Retrieve configured data sources.

#### POST /data-sources

Add a new data source integration.

**Request Body**:

```json
{
  "name": "Customer Database",
  "type": "database",
  "description": "Main customer database",
  "config": {
    "host": "db.example.com",
    "port": 5432,
    "database": "customers",
    "ssl": true
  },
  "credentials": {
    "encrypted": true,
    "fields": {
      "username": "db_user",
      "password": "encrypted_password"
    }
  }
}
```

## SDKs and Libraries

### JavaScript/TypeScript

```bash
npm install @marcopolo-challenge/api-client
```

```typescript
import { MarcoPoloClient } from "@marcopolo-challenge/api-client";

const client = new MarcoPoloClient({
  baseUrl: "https://api.marcopolo-challenge.com/v1",
  apiKey: "your-api-key",
});

// Create a campaign
const campaign = await client.campaigns.create({
  name: "My Campaign",
  channels: ["email", "sms"],
  targetAudience: {
    demographics: {
      ageRange: [25, 45],
      gender: "all",
    },
  },
});

// Get analytics
const analytics = await client.analytics.get({
  campaignId: campaign.id,
  startDate: "2024-01-01",
  endDate: "2024-01-31",
});
```

### Python

```bash
pip install marcopolo-challenge-api
```

```python
from marcopolo_challenge import MarcoPoloClient

client = MarcoPoloClient(
    base_url='https://api.marcopolo-challenge.com/v1',
    api_key='your-api-key'
)

# Create a campaign
campaign = client.campaigns.create({
    'name': 'My Campaign',
    'channels': ['email', 'sms'],
    'targetAudience': {
        'demographics': {
            'ageRange': [25, 45],
            'gender': 'all'
        }
    }
})

# Get analytics
analytics = client.analytics.get(
    campaign_id=campaign['id'],
    start_date='2024-01-01',
    end_date='2024-01-31'
)
```

## Webhooks

The API supports webhooks for real-time notifications:

### Webhook Events

- `campaign.created` - Campaign created
- `campaign.updated` - Campaign updated
- `campaign.started` - Campaign started
- `campaign.completed` - Campaign completed
- `analytics.updated` - Analytics data updated
- `data_source.synced` - Data source synchronized

### Webhook Payload

```json
{
  "event": "campaign.created",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Summer Sale Campaign",
    "status": "draft"
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "webhook_id": "webhook_123"
}
```

## Security

### HTTPS Only

All API communications must use HTTPS in production.

### Input Validation

All inputs are validated using Zod schemas to prevent injection attacks.

### Rate Limiting

API endpoints are rate-limited to prevent abuse and ensure fair usage.

### CORS

Cross-Origin Resource Sharing is properly configured for security.

### Security Headers

Comprehensive security headers are applied to all responses.

## Support

- **Documentation**: [https://docs.marcopolo-challenge.com](https://docs.marcopolo-challenge.com)
- **Support Email**: support@marcopolo-challenge.com
- **Status Page**: [https://status.marcopolo-challenge.com](https://status.marcopolo-challenge.com)
- **GitHub Issues**: [https://github.com/marcopolo-challenge/api/issues](https://github.com/marcopolo-challenge/api/issues)

## Changelog

### v1.0.0 (2024-09-27)

- Initial API release
- Campaign management endpoints
- Analytics and reporting
- AI assistant integration
- Data source management
- Comprehensive authentication and security
