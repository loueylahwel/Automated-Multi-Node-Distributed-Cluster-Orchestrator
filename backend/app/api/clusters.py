from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user, require_admin
from app.models.cluster import Cluster, ClusterLog, ClusterStatus
from app.models.user import User
from app.schemas.schemas import ClusterCreate, ClusterResponse, LogResponse
from app.tasks.cluster_tasks import create_cluster_task, destroy_cluster_task

router = APIRouter()

@router.post("/", response_model=ClusterResponse)
def create_cluster(
    cluster_in: ClusterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Cluster).filter(Cluster.name == cluster_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Cluster name already exists")

    cluster = Cluster(
        **cluster_in.dict(),
        owner_id=current_user.id,
        status=ClusterStatus.PENDING
    )
    db.add(cluster)
    db.commit()
    db.refresh(cluster)

    task = create_cluster_task.delay(cluster.id)
    cluster.celery_task_id = task.id
    db.commit()
    db.refresh(cluster)
    return cluster

@router.get("/", response_model=List[ClusterResponse])
def list_clusters(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "admin":
        return db.query(Cluster).all()
    return db.query(Cluster).filter(Cluster.owner_id == current_user.id).all()

@router.get("/{cluster_id}", response_model=ClusterResponse)
def get_cluster(
    cluster_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    cluster = db.query(Cluster).filter(Cluster.id == cluster_id).first()
    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")
    if cluster.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    return cluster

@router.delete("/{cluster_id}", response_model=ClusterResponse)
def delete_cluster(
    cluster_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    cluster = db.query(Cluster).filter(Cluster.id == cluster_id).first()
    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")
    if cluster.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    if cluster.status in [ClusterStatus.DESTROYING, ClusterStatus.DESTROYED]:
        raise HTTPException(status_code=400, detail="Cluster already being destroyed")

    cluster.status = ClusterStatus.DESTROYING
    db.commit()

    task = destroy_cluster_task.delay(cluster_id)
    cluster.celery_task_id = task.id
    db.commit()
    db.refresh(cluster)
    return cluster

@router.get("/{cluster_id}/logs", response_model=List[LogResponse])
def get_cluster_logs(
    cluster_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    cluster = db.query(Cluster).filter(Cluster.id == cluster_id).first()
    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")
    if cluster.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    return db.query(ClusterLog).filter(ClusterLog.cluster_id == cluster_id)\
             .order_by(ClusterLog.created_at.asc()).all()
