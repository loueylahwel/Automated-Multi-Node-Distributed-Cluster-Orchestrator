# Deployment Guide

## Local Deployment (Windows 11 + WSL2 + Docker Desktop)

### Prerequisites

1. **Enable WSL2 on Windows 11**
   ```powershell
   wsl --install
   wsl --set-default-version 2
   ```

2. **Install Docker Desktop**
   - Download from https://www.docker.com/products/docker-desktop/
   - In Settings → General: enable "Use the WSL 2 based engine"
   - In Settings → Resources → WSL Integration: enable your distro

3. **Verify setup**
   ```powershell
   docker --version
   docker-compose --version
   wsl --list --verbose
   ```

### First-time Setup

```powershell
# From project root in PowerShell
.\setup.ps1
```

### Reset Everything

```powershell
.\setup.ps1 -Reset
```

### Tear Down

```powershell
.\setup.ps1 -Down
```

---

## WSL2 Terminal (Recommended for Development)

Open WSL2 terminal and navigate to the project:

```bash
cd /mnt/c/Users/<YourUser>/cluster-orchestrator
chmod +x setup.sh
./setup.sh
```

---

## Manual Docker Commands

### Build images
```bash
docker-compose build
```

### Start all services
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f backend
docker-compose logs -f celery-worker
```

### Stop without removing data
```bash
docker-compose stop
```

### Stop and remove all volumes
```bash
docker-compose down -v
```

### Scale Celery workers
```bash
docker-compose up -d --scale celery-worker=3
```

---

## Start the Hadoop Cluster

The Hadoop containers use Docker Compose profiles to avoid starting automatically:

```bash
# Start Hadoop master + 2 workers
docker-compose --profile hadoop up -d

# Verify
docker-compose ps
```

Access:
- HDFS NameNode UI: http://localhost:9870
- YARN ResourceManager: http://localhost:8088

---

## Database Operations

### Connect to PostgreSQL
```bash
docker-compose exec postgres psql -U orchestrator -d orchestrator
```

### Run migrations manually
```bash
docker-compose exec backend alembic upgrade head
```

### Create a new migration
```bash
docker-compose exec backend alembic revision --autogenerate -m "add_field"
```

### Re-seed users
```bash
docker-compose exec backend python /app/../scripts/seed.py
```

---

## Monitoring

### Grafana
- URL: http://localhost:3001
- Login: `admin` / `admin`
- Dashboards are pre-provisioned under "Cluster Orchestrator"

### Prometheus
- URL: http://localhost:9090
- Targets: http://localhost:9090/targets

### Celery Flower
- URL: http://localhost:5555
- Shows active tasks, workers, and task history

---

## Troubleshooting

### Port conflicts
If any port is already in use, edit `docker-compose.yml` and change the host port:
```yaml
ports:
  - "8001:8000"   # changed host port from 8000 to 8001
```

### Backend not starting
```bash
docker-compose logs backend
# Common fix: wait for postgres
docker-compose restart backend
```

### Celery worker not picking up tasks
```bash
docker-compose logs celery-worker
docker-compose restart celery-worker
```

### Database connection refused
```bash
docker-compose ps postgres        # check if running
docker-compose restart postgres
docker-compose restart backend
```

### WSL2 Docker socket issues
```bash
# In WSL2
sudo service docker start
# Or restart Docker Desktop
```

### Frontend not loading
```bash
docker-compose logs frontend
# Make sure port 5173 is not blocked by firewall
```

---

## Production Considerations

This project is designed for local development and demonstration. For production:

1. **Secrets**: Replace hardcoded `SECRET_KEY` with environment variables from a secrets manager
2. **Database**: Use a managed PostgreSQL (e.g. RDS, Cloud SQL)
3. **Redis**: Use a managed Redis (e.g. ElastiCache, Redis Cloud)
4. **Celery**: Run multiple workers with proper concurrency settings
5. **HTTPS**: Add an nginx reverse proxy with TLS termination
6. **Terraform**: Switch from Docker provider to AWS/GCP/Azure provider for real cloud nodes
7. **Ansible**: Use real SSH-based inventory instead of Docker connection
