#!/bin/bash
set -e

echo "========================================="
echo "  TopCom Project Deployment"
echo "  Frontend: http://13.125.139.31:3000"
echo "  Backend:  http://13.125.139.31:8088"
echo "========================================="

# 1. Create necessary directories
echo "[1/4] Setting up directories..."
mkdir -p topcom-server/data
mkdir -p topcom-server/uploads
xattr -cr topcom-server/data topcom-server/uploads 2>/dev/null || true
chmod -R 777 topcom-server/data topcom-server/uploads

# 2. Stop existing containers (if any)
echo "[2/4] Stopping existing containers..."
docker compose down 2>/dev/null || true

# 3. Build and start containers
echo "[3/4] Building and starting containers..."
docker compose up -d --build

# 4. Verify
echo "[4/4] Verifying deployment..."
echo ""
docker compose ps
echo ""
echo "========================================="
echo "  Deployment complete!"
echo "  Frontend: http://13.125.139.31:3000"
echo "  Backend:  http://13.125.139.31:8088"
echo "========================================="
echo ""
echo "View logs: docker compose logs -f"
echo "Stop:      docker compose down"
