from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime

# Auth schemas
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: Optional[str] = "user"

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# Cluster schemas
class ClusterCreate(BaseModel):
    name: str
    master_nodes: int = 1
    worker_nodes: int = 2
    hadoop_version: str = "3.3.6"
    spark_version: str = "3.5.0"
    cpu_per_node: int = 2
    memory_per_node: str = "4g"

class ClusterResponse(BaseModel):
    id: int
    name: str
    status: str
    master_nodes: int
    worker_nodes: int
    hadoop_version: str
    spark_version: str
    cpu_per_node: int
    memory_per_node: str
    celery_task_id: Optional[str]
    infrastructure_output: Optional[Any]
    owner_id: int
    created_at: datetime
    updated_at: Optional[datetime]
    class Config:
        from_attributes = True

class LogResponse(BaseModel):
    id: int
    cluster_id: int
    level: str
    message: str
    source: str
    created_at: datetime
    class Config:
        from_attributes = True
