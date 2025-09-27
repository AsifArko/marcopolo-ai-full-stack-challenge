# MarcoPolo Challenge

A marketing automation platform built with Next.js 15, featuring multi-channel campaign management, AI-powered analytics, real-time chat assistance, and enterprise-grade security.

## 🚀 Features

### Core Features

- **Multi-Channel Campaign Management**: Email, SMS, Push Notifications, WhatsApp
- **AI-Powered Analytics**: Real-time insights and performance tracking
- **Intelligent Chat Assistant**: AI-powered marketing guidance and content generation
- **Data Source Integration**: Connect with Google Analytics, Facebook Ads, Shopify, and more
- **User Authentication**: Secure login with NextAuth.js and OAuth providers
- **Real-time Performance Monitoring**: Comprehensive system health and performance tracking

### Technical Features

- **Modern Tech Stack**: Next.js 15, TypeScript, Tailwind CSS, Prisma ORM
- **Enterprise Security**: Input validation, CORS protection, rate limiting, encryption
- **Comprehensive Testing**: Unit tests, integration tests, E2E tests with Playwright
- **Production Ready**: CI/CD pipeline, monitoring, backup systems, incident response
- **API Documentation**: Complete OpenAPI specification with interactive Swagger UI

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **PostgreSQL**: v14 or higher (for production)
- **Redis**: v6 or higher (optional, for caching)
- **Git**: For version control

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/marcopolo-challenge.git
cd marcopolo-challenge
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template and configure your variables:

```bash
cp env.example .env.local
```

<details>
<summary>📋 Environment Variables Configuration</summary>

Edit `.env.local` with your configuration:

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/marcopolo_challenge"

# NextAuth.js
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# AI Service (Required for AI Chat)
OPENAI_API_KEY="your-openai-api-key"

# External Services (Optional)
GTM_API_KEY="your-gtm-api-key"
FACEBOOK_ACCESS_TOKEN="your-facebook-access-token"
SHOPIFY_ACCESS_TOKEN="your-shopify-access-token"

# Email Service (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# SMS Service (Optional)
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="your-twilio-phone-number"

# Push Notifications (Optional)
VAPID_PUBLIC_KEY="your-vapid-public-key"
VAPID_PRIVATE_KEY="your-vapid-private-key"

# WhatsApp Business API (Optional)
WHATSAPP_ACCESS_TOKEN="your-whatsapp-access-token"
WHATSAPP_PHONE_NUMBER_ID="your-whatsapp-phone-number-id"

# Redis (Optional, for caching)
REDIS_URL="redis://localhost:6379"

# Monitoring (Optional)
SENTRY_DSN="your-sentry-dsn"
VERCEL_ANALYTICS_ID="your-vercel-analytics-id"
```

</details>

### 4. Database Setup

#### Option A: Using Docker (Recommended for Development)

<details>
<summary>🐳 Docker Setup Scripts</summary>

```bash
# Start PostgreSQL with Docker
docker run --name marcopolo-postgres \
  -e POSTGRES_DB=marcopolo_challenge \
  -e POSTGRES_USER=marcopolo \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15

# Start Redis with Docker (optional)
docker run --name marcopolo-redis \
  -p 6379:6379 \
  -d redis:7-alpine
```

</details>

#### Option B: Local Installation

Install PostgreSQL and Redis locally, then create the database:

```sql
CREATE DATABASE marcopolo_challenge;
CREATE USER marcopolo WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE marcopolo_challenge TO marcopolo;
```

### 5. Database Migration

<details>
<summary>🗄️ Database Migration Scripts</summary>

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed the database
npx prisma db seed
```

</details>

### 6. Start the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## 🧪 Testing

### Run All Tests

<details>
<summary>🧪 Testing Scripts</summary>

```bash
# Run unit and integration tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run all tests
npm run test:all
```

### Test Commands

```bash
# Unit tests with Jest
npm run test

# Watch mode for development
npm run test:watch

# E2E tests with Playwright
npm run test:e2e

# E2E tests with UI
npm run test:e2e:ui

# E2E tests in headed mode
npm run test:e2e:headed

# E2E tests in debug mode
npm run test:e2e:debug
```

</details>

## 🏗️ Building for Production

### 1. Build the Application

```bash
npm run build
```

### 2. Start Production Server

```bash
npm start
```

### 3. Bundle Analysis

<details>
<summary>📊 Bundle Analysis Scripts</summary>

```bash
# Analyze bundle size
npm run analyze

# Analyze server bundle
npm run analyze:server

# Analyze browser bundle
npm run analyze:browser
```

</details>

## 🚀 Deployment

### Vercel Deployment (Recommended)

<details>
<summary>🚀 Vercel Deployment Scripts</summary>

1. **Install Vercel CLI**

   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**

   ```bash
   vercel login
   ```

3. **Deploy**

   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables**
   - Go to Vercel Dashboard → Project Settings → Environment Variables
   - Add all production environment variables
   </details>

### Manual Deployment

<details>
<summary>🔧 Manual Deployment Scripts</summary>

1. **Build the application**

   ```bash
   npm run build
   ```

2. **Deploy to your hosting provider**
   - Upload the `.next` folder and `package.json`
   - Install dependencies: `npm install --production`
   - Start the server: `npm start`
   </details>

## 📁 Project Structure

```
marcopolo-challenge/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── campaigns/          # Campaign management
│   │   ├── analytics/          # Analytics dashboard
│   │   ├── chat/              # AI Chat interface
│   │   ├── data-sources/      # Data source management
│   │   └── dashboard/         # Main dashboard
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components
│   │   ├── auth/             # Authentication components
│   │   ├── campaign/         # Campaign components
│   │   ├── analytics/        # Analytics components
│   │   ├── chat/             # Chat components
│   │   └── layout/           # Layout components
│   ├── lib/                  # Utility libraries
│   │   ├── auth/             # Authentication utilities
│   │   ├── db/               # Database utilities
│   │   ├── security/         # Security utilities
│   │   ├── validations/      # Input validation
│   │   └── monitoring/       # Monitoring utilities
│   ├── hooks/                # Custom React hooks
│   └── types/                # TypeScript type definitions
├── prisma/                   # Database schema and migrations
├── __tests__/               # Test files
├── e2e/                     # End-to-end tests
├── documentation/           # Project documentation
├── docs/                    # Additional documentation
├── scripts/                 # Utility scripts
├── public/                  # Static assets
├── .github/                 # GitHub Actions workflows
└── vercel.json             # Vercel configuration
```

## 🔧 Configuration

### Environment Variables

| Variable          | Required | Description                        |
| ----------------- | -------- | ---------------------------------- |
| `DATABASE_URL`    | ✅       | PostgreSQL connection string       |
| `NEXTAUTH_SECRET` | ✅       | Secret key for NextAuth.js         |
| `NEXTAUTH_URL`    | ✅       | Application URL                    |
| `OPENAI_API_KEY`  | ⚠️       | Required for AI Chat features      |
| `REDIS_URL`       | ❌       | Redis connection string (optional) |
| `SENTRY_DSN`      | ❌       | Sentry error tracking (optional)   |

### Database Configuration

The application uses Prisma ORM with PostgreSQL. Key models include:

- **User**: User accounts and authentication
- **Campaign**: Marketing campaigns
- **Analytics**: Performance metrics
- **DataSource**: External data integrations
- **ChatMessage**: AI chat conversations

### Security Configuration

- **Input Validation**: Zod schemas for all inputs
- **CORS Protection**: Configurable origin restrictions
- **Rate Limiting**: API endpoint protection
- **Security Headers**: HSTS, CSP, X-Frame-Options
- **Data Encryption**: AES-256-GCM encryption for sensitive data

## 📊 Monitoring and Health Checks

### Health Check Endpoints

- **Basic Health**: `GET /api/health`
- **Detailed Health**: `POST /api/health`

### Monitoring Features

- **Performance Monitoring**: Response times, memory usage, CPU usage
- **Error Tracking**: Comprehensive error logging and alerting
- **Security Monitoring**: Failed login attempts, suspicious activity
- **Uptime Monitoring**: Service availability tracking

## 🔒 Security Features

### Authentication & Authorization

- NextAuth.js with multiple providers
- JWT token management
- Role-based access control
- Session management

### Data Protection

- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Data encryption at rest and in transit

### Security Monitoring

- Real-time security event logging
- Vulnerability scanning
- Security alert system
- Incident response procedures

## 🧪 API Documentation

### Interactive API Documentation

Access the Swagger UI at: `http://localhost:3000/api/docs`

### Key API Endpoints

- **Authentication**: `/api/auth/*`
- **Campaigns**: `/api/campaigns`
- **Analytics**: `/api/analytics`
- **Data Sources**: `/api/data-sources`
- **AI Chat**: `/api/chat`
- **Health Check**: `/api/health`

## 🐛 Troubleshooting

### Common Issues

<details>
<summary>🐛 Database Connection Issues</summary>

```bash
# Check database connection
npx prisma db pull --print

# Reset database
npx prisma migrate reset

# Regenerate Prisma client
npx prisma generate
```

</details>

<details>
<summary>🔨 Build Issues</summary>

```bash
# Clear Next.js cache
rm -rf .next

# Clear node_modules
rm -rf node_modules package-lock.json
npm install

# Type check
npm run type-check
```

</details>

<details>
<summary>🧪 Test Issues</summary>

```bash
# Clear Jest cache
npm run test -- --clearCache

# Update Playwright browsers
npx playwright install
```

</details>

### Debug Mode

<details>
<summary>🐛 Debug Mode Script</summary>

Enable debug logging by setting:

```bash
DEBUG=* npm run dev
```

</details>

## 📚 Documentation

### Available Documentation

- **API Documentation**: `documentation/api/README.md`
- **User Guide**: `documentation/user/README.md`
- **Developer Guide**: `documentation/developer/README.md`
- **Deployment Guide**: `documentation/deployment/README.md`
- **Troubleshooting**: `documentation/troubleshooting/README.md`
- **FAQ**: `documentation/faq/README.md`
- **Best Practices**: `documentation/best-practices/README.md`

### Additional Resources

- **Security Guide**: `docs/SECURITY.md`
- **Production Deployment**: `docs/PRODUCTION_DEPLOYMENT.md`
- **Incident Response Plan**: `docs/INCIDENT_RESPONSE_PLAN.md`
- **Deployment Checklist**: `docs/DEPLOYMENT_CHECKLIST.md`

## 🤝 Contributing

### Development Workflow

<details>
<summary>🔄 Development Workflow Scripts</summary>

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Run tests**
   ```bash
   npm run test:all
   ```
5. **Commit your changes**
   ```bash
   git commit -m "Add your feature"
   ```
6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```
7. **Create a Pull Request**
</details>

### Code Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured with Next.js rules
- **Prettier**: Code formatting
- **Testing**: Minimum 80% coverage required
- **Documentation**: JSDoc comments for functions

## 📄 License

**⚠️ IMPORTANT: PROPRIETARY SOFTWARE**

This software is proprietary and confidential. It is provided solely for evaluation purposes in connection with a coding challenge/technical assessment.

**RESTRICTIONS:**

- ❌ **NO COMMERCIAL USE** - Cannot be used for commercial purposes
- ❌ **NO COPYING** - Cannot be copied, modified, or distributed
- ❌ **NO DERIVATIVE WORKS** - Cannot create derivative works
- ❌ **NO REVERSE ENGINEERING** - Cannot reverse engineer or decompile
- ✅ **VIEW ONLY** - Can only be viewed for assessment purposes

By accessing this repository, you agree to be bound by the terms of the [LICENSE](LICENSE) file. Any unauthorized use is strictly prohibited and may result in legal action.

**For licensing inquiries, contact:**

- **Email:** asif.imch@gmail.com
- **Phone:** +1 (267) 618-4580

## 🆘 Support

### Getting Help

- **Documentation**: Check the `documentation/` folder
- **Issues**: Create a GitHub issue
- **Discussions**: Use GitHub Discussions
- **Email**: support@marcopolo.com

### Community

- **GitHub**: [marcopolo-challenge](https://github.com/your-username/marcopolo-challenge)
- **Discord**: [Join our community](https://discord.gg/marcopolo)
- **Twitter**: [@marcopolo](https://twitter.com/marcopolo)

## 🎯 Roadmap

### Upcoming Features

- [ ] Advanced AI-powered campaign optimization
- [ ] Multi-language support
- [ ] Mobile application
- [ ] Advanced reporting and analytics
- [ ] Third-party marketplace integrations
- [ ] White-label solutions

### Version History

- **v0.1.0**: Initial release with core features
- **v0.2.0**: Enhanced security and monitoring
- **v0.3.0**: Production deployment ready

---

## 🏆 Acknowledgments

- **Next.js Team**: For the amazing framework
- **Prisma Team**: For the excellent ORM
- **Vercel Team**: For seamless deployment
- **Open Source Community**: For the incredible tools and libraries

---
