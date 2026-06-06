from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class ClusterStatus:
    PENDING = "pending"
    PROVISIONING = "provisioning"
    CONFIGURING = "configuring"
    RUNNING = "running"
    DESTROYING = "destroying"
    DESTROYED = "destroyed"
    FAILED = "failed"

class Cluster(Base):
    __tablename__ = "clusters"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    status = Column(String, default=ClusterStatus.PENDING)
    master_nodes = Column(Integer, default=1)
    worker_nodes = Column(Integer, default=2)
    hadoop_version = Column(String, default="3.3.6")
    spark_version = Column(String, default="3.5.0")
    cpu_per_node = Column(Integer, default=2)
    memory_per_node = Column(String, default="4g")
    celery_task_id = Column(String, nullable=True)
    infrastructure_output = Column(JSON, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    owner = relationship("User", backref="clusters")
    logs = relationship("ClusterLog", back_populates="cluster", cascade="all, delete-orphan")

class ClusterLog(Base):
    __tablename__ = "cluster_logs"

    id = Column(Integer, primary_key=True, index=True)
    cluster_id = Column(Integer, ForeignKey("clusters.id"))
    level = Column(String, default="INFO")
    message = Column(Text, nullable=False)
    source = Column(String, default="system")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    cluster = relationship("Cluster", back_populates="logs")
