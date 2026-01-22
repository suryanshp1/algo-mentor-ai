# AlgoMentor AI - Docker Deployment Guide

## Quick Start with Docker

### Prerequisites

- Docker Desktop installed
- Docker Compose installed
- At least 8GB RAM available
- 10GB disk space

### 1. Build and Start All Services

```bash
# Build images and start containers
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

### 2. Pull Ollama Model

After containers are running, pull the AI model:

```bash
# Enter Ollama container
docker exec -it algo-mentor-ai-ollama-1 bash

# Pull the model
ollama pull qwen2.5-coder:7b

# Exit container
exit
```

### 3. Seed Database

```bash
# Enter backend container
docker exec -it algo-mentor-ai-backend-1 sh

# Run seed script
npm run db:setup

# Exit container
exit
```

### 4. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Ollama**: http://localhost:11434

---

## Docker Commands

### Start Services

```bash
docker-compose up
```

### Stop Services

```bash
docker-compose down
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f ollama
```

### Rebuild After Code Changes

```bash
docker-compose up --build
```

### Clean Everything

```bash
# Stop and remove containers, networks
docker-compose down

# Remove volumes (WARNING: deletes database)
docker-compose down -v

# Remove images
docker-compose down --rmi all
```

---

## Service Details

### Frontend

- **Port**: 3000
- **Build**: Production Vite build
- **Hot Reload**: Disabled in production

### Backend

- **Port**: 8000
- **Build**: TypeScript compiled to JavaScript
- **Database**: SQLite in `/app/data` volume

### Ollama

- **Port**: 11434
- **Model**: qwen2.5-coder:7b (4GB)
- **Volume**: Persistent model storage

---

## Environment Variables

Create `.env` file in root directory:

```env
# AI Provider
AI_PROVIDER=ollama
OLLAMA_MODEL=qwen2.5-coder:7b

# Optional: OpenAI
OPENAI_API_KEY=your-key-here

# Backend
NODE_ENV=production
PORT=8000
```

---

## Troubleshooting

### Ollama Model Not Found

```bash
docker exec -it algo-mentor-ai-ollama-1 ollama pull qwen2.5-coder:7b
```

### Database Not Seeded

```bash
docker exec -it algo-mentor-ai-backend-1 npm run db:setup
```

### Port Already in Use

```bash
# Change ports in docker-compose.yml
ports:
  - "3001:3000"  # Frontend
  - "8001:8000"  # Backend
```

### Out of Memory

```bash
# Increase Docker Desktop memory limit
# Docker Desktop → Settings → Resources → Memory
# Recommended: 8GB minimum
```

### Backend Can't Connect to Ollama

```bash
# Check if Ollama is running
docker ps | grep ollama

# Check Ollama logs
docker-compose logs ollama

# Restart Ollama
docker-compose restart ollama
```

---

## Production Deployment

### Using Docker Swarm

```bash
docker swarm init
docker stack deploy -c docker-compose.yml algomentor
```

### Using Kubernetes

Convert docker-compose.yml to Kubernetes manifests:

```bash
kompose convert
kubectl apply -f .
```

### Cloud Deployment

- **AWS**: ECS with Fargate
- **GCP**: Cloud Run
- **Azure**: Container Instances

---

## Performance Optimization

### 1. Multi-stage Builds

Already implemented in Dockerfiles

### 2. Layer Caching

```bash
# Use BuildKit for better caching
DOCKER_BUILDKIT=1 docker-compose build
```

### 3. Resource Limits

Add to docker-compose.yml:

```yaml
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 4G
    reservations:
      cpus: '1'
      memory: 2G
```

---

## Security Best Practices

1. **Don't expose unnecessary ports**
2. **Use environment variables for secrets**
3. **Run containers as non-root user**
4. **Keep images updated**
5. **Use Docker secrets for production**

---

## Monitoring

### Health Checks

```bash
# Backend health
curl http://localhost:8000/health

# Ollama health
curl http://localhost:11434/api/tags
```

### Container Stats

```bash
docker stats
```

### Logs

```bash
# Follow all logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail=100
```

---

## Backup and Restore

### Backup Database

```bash
docker cp algo-mentor-ai-backend-1:/app/data/algomentor.db ./backup.db
```

### Restore Database

```bash
docker cp ./backup.db algo-mentor-ai-backend-1:/app/data/algomentor.db
docker-compose restart backend
```

### Backup Ollama Models

```bash
docker run --rm -v algo-mentor-ai_ollama-data:/data -v $(pwd):/backup alpine tar czf /backup/ollama-backup.tar.gz /data
```

---

## Development vs Production

### Development (Current Setup)

- Hot reload enabled
- Source code mounted as volumes
- Debug logging
- Development dependencies

### Production (Recommended)

- Built images only
- No volume mounts
- Production logging
- Minimal dependencies
- Health checks
- Auto-restart policies

---

**For local development, use `npm run dev` instead of Docker for faster iteration!**
