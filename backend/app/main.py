from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator
from app.api import clusters, auth
from app.core.database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Cluster Orchestrator API",
    description="Automated Multi-Node Distributed Cluster Orchestrator",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Instrumentator().instrument(app).expose(app, endpoint="/metrics")

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(clusters.router, prefix="/api/clusters", tags=["clusters"])

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "cluster-orchestrator"}