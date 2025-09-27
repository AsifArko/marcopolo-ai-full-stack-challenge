#!/bin/bash

# Production Database Setup Script
# This script sets up the production PostgreSQL database for MarcoPolo Challenge

set -e

echo "🚀 Setting up production database for MarcoPolo Challenge..."

# Check if required environment variables are set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Error: DATABASE_URL environment variable is not set"
    exit 1
fi

if [ -z "$NODE_ENV" ]; then
    echo "❌ Error: NODE_ENV environment variable is not set"
    exit 1
fi

if [ "$NODE_ENV" != "production" ]; then
    echo "❌ Error: This script should only be run in production environment"
    exit 1
fi

echo "📊 Database URL: ${DATABASE_URL}"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Run database migrations
echo "🗄️ Running database migrations..."
npx prisma migrate deploy

# Seed production data (optional)
if [ "$SEED_PRODUCTION_DATA" = "true" ]; then
    echo "🌱 Seeding production data..."
    npx prisma db seed
fi

# Verify database connection
echo "✅ Verifying database connection..."
npx prisma db pull --print

echo "🎉 Production database setup completed successfully!"

# Display database status
echo "📈 Database Status:"
npx prisma studio --browser none &
STUDIO_PID=$!
sleep 2
kill $STUDIO_PID 2>/dev/null || true

echo "✨ Database is ready for production use!"
