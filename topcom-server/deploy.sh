#!/bin/bash

# Deployment Script for TopCom Server on Ubuntu

# Ensure the script stops on first error
set -e

echo "🚀 Starting TopCom Server Deployment..."

# 1. Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "👉 Please copy .env.example to .env and fill in your production secrets."
    exit 1
fi

# 2. Create data and upload directories with correct permissions
# The Dockerfile uses a non-root user (uid 1001), so we must ensure these directories are writable by 1001.
echo "📂 Setting up data directories..."
mkdir -p data
mkdir -p uploads

# If we are root or have sudo access, we try to chown.
# If running as a regular user on Ubuntu, you might need to run this script with sudo or set permissions manually.
# We'll stick to a safe approach: if the directories exist, we hope the permissions are right,
# but user might need to run: sudo chown -R 1001:1001 data uploads
chmod 777 data uploads # Permissive approach for simplicity, or 755 if ownership matches
echo "✅ Directories ready."

# 3. Pull latest code (Optional: Uncomment if you want this script to also pull from git)
# echo "⬇️ Pulling latest changes..."
# git pull origin main

# 4. Build and Start Containers
echo "🐳 Building and starting containers..."
# We use sudo here because docker usually requires it on Ubuntu, unless added to docker group.
if command -v docker-compose &> /dev/null; then
    docker-compose -f docker-compose.prod.yml up -d --build
else
    docker compose -f docker-compose.prod.yml up -d --build
fi

echo "✅ Deployment successful! TopCom Server should be running."
echo "📜 Monitoring logs (Ctrl+C to exit logs)..."

# 5. Show logs
if command -v docker-compose &> /dev/null; then
    docker-compose -f docker-compose.prod.yml logs -f
else
    docker compose -f docker-compose.prod.yml logs -f
fi
