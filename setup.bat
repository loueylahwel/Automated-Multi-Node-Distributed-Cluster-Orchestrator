@echo off
setlocal enabledelayedexpansion

echo.
echo  ================================================
echo   Cluster Orchestrator - Setup
echo   Hadoop + Spark on Docker Desktop (Win11)
echo  ================================================
echo.

REM Check Docker is available
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop is not running. Please start it first.
    pause
    exit /b 1
)
echo [OK] Docker Desktop is running

REM Handle flags
if "%1"=="down" goto :down
if "%1"=="reset" goto :reset

REM Build images
echo.
echo [1/6] Building Docker images...
docker-compose build
if errorlevel 1 (echo [ERROR] Build failed & pause & exit /b 1)

REM Start DB + Redis first
echo.
echo [2/6] Starting PostgreSQL and Redis...
docker-compose up -d postgres redis
echo     Waiting 10 seconds for database to be ready...
timeout /t 10 /nobreak >nul

REM Start backend services
echo.
echo [3/6] Starting backend + Celery workers...
docker-compose up -d backend celery-worker celery-flower
echo     Waiting 6 seconds for backend to initialize...
timeout /t 6 /nobreak >nul

REM Seed DB
echo.
echo [4/6] Seeding database with default users...
docker-compose exec -T backend python /app/scripts/seed.py
if errorlevel 1 (
    echo     [WARN] Seed may have already run, continuing...
)

REM Frontend
echo.
echo [5/6] Starting frontend...
docker-compose up -d frontend

REM Monitoring
echo.
echo [6/6] Starting Prometheus + Grafana...
docker-compose up -d prometheus grafana

echo.
echo  ================================================
echo   All services are running!
echo  ================================================
echo.
echo   Frontend UI  : http://localhost:5173
echo   API (FastAPI) : http://localhost:8000
echo   API Docs      : http://localhost:8000/docs
echo   Celery Flower : http://localhost:5555
echo   Grafana       : http://localhost:3001  (admin/admin)
echo   Prometheus    : http://localhost:9090
echo.
echo   Default login : admin / admin123
echo.
echo   To stop:  setup.bat down
echo   To reset: setup.bat reset
echo.
pause
exit /b 0

:down
echo Stopping all services and removing volumes...
docker-compose down -v
echo [OK] Done.
pause
exit /b 0

:reset
echo Resetting environment...
docker-compose down -v --remove-orphans
echo [OK] Reset complete. Run setup.bat to start fresh.
pause
exit /b 0