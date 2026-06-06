#!/bin/bash
# setup.sh - Linux/WSL2 setup script

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║     Cluster Orchestrator - Setup Script          ║${NC}"
echo -e "${CYAN}║     Hadoop + Spark on Docker                     ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════╝${NC}"
echo ""

check_cmd() {
    if ! command -v "$1" &>/dev/null; then
        echo -e "${RED}[✗] $1 not found. Please install it first.${NC}"
        exit 1
    fi
    echo -e "${GREEN}[✓] $1 found${NC}"
}

check_cmd docker
check_cmd docker-compose

if [ "$1" = "down" ]; then
    echo -e "${YELLOW}Shutting down all services...${NC}"
    docker-compose down -v
    echo -e "${GREEN}[✓] Done${NC}"
    exit 0
fi

if [ "$1" = "reset" ]; then
    echo -e "${YELLOW}Resetting environment...${NC}"
    docker-compose down -v --remove-orphans
fi

echo -e "${YELLOW}\nBuilding Docker images...${NC}"
docker-compose build --parallel

echo -e "${YELLOW}\nStarting postgres and redis...${NC}"
docker-compose up -d postgres redis

echo "Waiting for database..."
sleep 8

echo -e "${YELLOW}\nStarting backend services...${NC}"
docker-compose up -d backend celery-worker celery-flower

sleep 5

echo -e "${YELLOW}\nSeeding database...${NC}"
docker-compose exec -T backend python /app/../scripts/seed.py || true

echo -e "${YELLOW}\nStarting frontend...${NC}"
docker-compose up -d frontend

echo -e "${YELLOW}\nStarting monitoring...${NC}"
docker-compose up -d prometheus grafana

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║            All Services Running!                 ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${CYAN}Frontend:   http://localhost:5173${NC}"
echo -e "  ${CYAN}API:        http://localhost:8000${NC}"
echo -e "  ${CYAN}API Docs:   http://localhost:8000/docs${NC}"
echo -e "  ${CYAN}Flower:     http://localhost:5555${NC}"
echo -e "  ${CYAN}Grafana:    http://localhost:3001${NC}"
echo ""
echo -e "  Default login: ${YELLOW}admin / admin123${NC}"
echo ""
