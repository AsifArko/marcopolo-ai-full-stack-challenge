#!/bin/bash

# Production Backup Script
# This script creates automated backups of the MarcoPolo Challenge production database

set -e

# Configuration
BACKUP_DIR="/backups"
RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-30}
DATABASE_URL=${DATABASE_URL}
BACKUP_SCHEDULE=${BACKUP_SCHEDULE:-"0 2 * * *"}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $1" >&2
}

warning() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $1"
}

# Check if required environment variables are set
if [ -z "$DATABASE_URL" ]; then
    error "DATABASE_URL environment variable is not set"
    exit 1
fi

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Function to create database backup
create_database_backup() {
    local timestamp=$(date +"%Y%m%d_%H%M%S")
    local backup_file="$BACKUP_DIR/marcopolo_db_backup_$timestamp.sql"
    
    log "Creating database backup..."
    
    # Extract database connection details from DATABASE_URL
    # Format: postgresql://username:password@host:port/database
    local db_url="$DATABASE_URL"
    
    # Use pg_dump to create backup
    if command -v pg_dump >/dev/null 2>&1; then
        pg_dump "$db_url" > "$backup_file"
    else
        error "pg_dump not found. Please install PostgreSQL client tools."
        exit 1
    fi
    
    # Compress the backup
    gzip "$backup_file"
    local compressed_file="${backup_file}.gz"
    
    log "Database backup created: $compressed_file"
    
    # Verify backup integrity
    if gzip -t "$compressed_file"; then
        log "Backup integrity verified"
    else
        error "Backup integrity check failed"
        rm -f "$compressed_file"
        exit 1
    fi
    
    echo "$compressed_file"
}

# Function to create application backup
create_application_backup() {
    local timestamp=$(date +"%Y%m%d_%H%M%S")
    local backup_file="$BACKUP_DIR/marcopolo_app_backup_$timestamp.tar.gz"
    
    log "Creating application backup..."
    
    # Backup application files (excluding node_modules, .git, etc.)
    tar -czf "$backup_file" \
        --exclude="node_modules" \
        --exclude=".git" \
        --exclude=".next" \
        --exclude="coverage" \
        --exclude="test-results" \
        --exclude="*.log" \
        .
    
    log "Application backup created: $backup_file"
    echo "$backup_file"
}

# Function to upload backup to cloud storage
upload_to_cloud() {
    local backup_file="$1"
    local filename=$(basename "$backup_file")
    
    log "Uploading backup to cloud storage..."
    
    # AWS S3 upload (if configured)
    if [ -n "$AWS_ACCESS_KEY_ID" ] && [ -n "$AWS_SECRET_ACCESS_KEY" ] && [ -n "$S3_BUCKET" ]; then
        aws s3 cp "$backup_file" "s3://$S3_BUCKET/backups/$filename"
        log "Backup uploaded to S3: s3://$S3_BUCKET/backups/$filename"
    fi
    
    # Google Cloud Storage upload (if configured)
    if [ -n "$GOOGLE_APPLICATION_CREDENTIALS" ] && [ -n "$GCS_BUCKET" ]; then
        gsutil cp "$backup_file" "gs://$GCS_BUCKET/backups/$filename"
        log "Backup uploaded to GCS: gs://$GCS_BUCKET/backups/$filename"
    fi
}

# Function to clean up old backups
cleanup_old_backups() {
    log "Cleaning up backups older than $RETENTION_DAYS days..."
    
    find "$BACKUP_DIR" -name "marcopolo_*_backup_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete
    find "$BACKUP_DIR" -name "marcopolo_*_backup_*.tar.gz" -type f -mtime +$RETENTION_DAYS -delete
    
    log "Old backups cleaned up"
}

# Function to send backup notification
send_notification() {
    local status="$1"
    local message="$2"
    
    # Email notification (if configured)
    if [ -n "$BACKUP_NOTIFICATION_EMAIL" ]; then
        echo "$message" | mail -s "MarcoPolo Backup $status" "$BACKUP_NOTIFICATION_EMAIL"
    fi
    
    # Slack notification (if configured)
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        local color="good"
        if [ "$status" = "FAILED" ]; then
            color="danger"
        fi
        
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"MarcoPolo Backup $status\", \"attachments\":[{\"color\":\"$color\", \"text\":\"$message\"}]}" \
            "$SLACK_WEBHOOK_URL"
    fi
}

# Main backup function
main() {
    log "Starting MarcoPolo Challenge backup process..."
    
    local db_backup=""
    local app_backup=""
    
    # Create database backup
    if db_backup=$(create_database_backup); then
        log "Database backup completed successfully"
    else
        error "Database backup failed"
        send_notification "FAILED" "Database backup failed"
        exit 1
    fi
    
    # Create application backup
    if app_backup=$(create_application_backup); then
        log "Application backup completed successfully"
    else
        error "Application backup failed"
        send_notification "FAILED" "Application backup failed"
        exit 1
    fi
    
    # Upload backups to cloud storage
    upload_to_cloud "$db_backup"
    upload_to_cloud "$app_backup"
    
    # Clean up old backups
    cleanup_old_backups
    
    # Send success notification
    send_notification "SUCCESS" "Backup completed successfully. Database: $(basename "$db_backup"), Application: $(basename "$app_backup")"
    
    log "Backup process completed successfully"
}

# Handle script arguments
case "${1:-}" in
    "database")
        create_database_backup
        ;;
    "application")
        create_application_backup
        ;;
    "cleanup")
        cleanup_old_backups
        ;;
    "test")
        log "Testing backup configuration..."
        if [ -z "$DATABASE_URL" ]; then
            error "DATABASE_URL not configured"
            exit 1
        fi
        log "Backup configuration test passed"
        ;;
    *)
        main
        ;;
esac
