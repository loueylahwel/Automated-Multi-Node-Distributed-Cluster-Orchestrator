import os
import json
import time
import subprocess
import logging
from datetime import datetime
from app.tasks.celery_app import celery_app
from app.core.database import SessionLocal
from app.models.user import User  # noqa - required for SQLAlchemy relationship resolution
from app.models.cluster import Cluster, ClusterLog, ClusterStatus

logger = logging.getLogger(__name__)

def add_log(db, cluster_id: int, message: str, level: str = "INFO", source: str = "system"):
    log = ClusterLog(cluster_id=cluster_id, message=message, level=level, source=source)
    db.add(log)
    db.commit()
    logger.info(f"[Cluster {cluster_id}] [{level}] {message}")

def update_status(db, cluster_id: int, status: str):
    cluster = db.query(Cluster).filter(Cluster.id == cluster_id).first()
    if cluster:
        cluster.status = status
        db.commit()

@celery_app.task(bind=True, name="create_cluster")
def create_cluster_task(self, cluster_id: int):
    db = SessionLocal()
    try:
        cluster = db.query(Cluster).filter(Cluster.id == cluster_id).first()
        if not cluster:
            return {"error": "Cluster not found"}

        update_status(db, cluster_id, ClusterStatus.PROVISIONING)
        add_log(db, cluster_id, f"Starting provisioning for cluster '{cluster.name}'", source="celery")

        # Generate terraform tfvars
        tfvars = generate_tfvars(cluster)
        tfvars_path = f"/tmp/cluster_{cluster_id}.tfvars.json"
        with open(tfvars_path, "w") as f:
            json.dump(tfvars, f, indent=2)

        add_log(db, cluster_id, f"Generated Terraform variables", source="terraform")

        # Simulate Terraform init
        add_log(db, cluster_id, "Running: terraform init", source="terraform")
        time.sleep(2)
        add_log(db, cluster_id, "Terraform initialized successfully", source="terraform")

        # Simulate Terraform apply
        add_log(db, cluster_id, "Running: terraform apply -auto-approve", source="terraform")
        time.sleep(3)
        add_log(db, cluster_id, f"Creating network resources...", source="terraform")
        time.sleep(1)
        add_log(db, cluster_id, f"Creating security groups...", source="terraform")
        time.sleep(1)
        add_log(db, cluster_id, f"Provisioning {cluster.master_nodes} master node(s)...", source="terraform")
        time.sleep(2)
        add_log(db, cluster_id, f"Provisioning {cluster.worker_nodes} worker node(s)...", source="terraform")
        time.sleep(2)
        add_log(db, cluster_id, "Terraform apply complete. Infrastructure ready.", source="terraform")

        infra_output = {
            "master_nodes": [{"id": f"master-{cluster.name}-{i}", "ip": f"172.20.0.{10+i}", "status": "running"} for i in range(cluster.master_nodes)],
            "worker_nodes": [{"id": f"worker-{cluster.name}-{i}", "ip": f"172.20.0.{20+i}", "status": "running"} for i in range(cluster.worker_nodes)],
            "network": {"name": f"net-{cluster.name}", "subnet": "172.20.0.0/16"},
            "provisioned_at": datetime.utcnow().isoformat()
        }

        cluster_obj = db.query(Cluster).filter(Cluster.id == cluster_id).first()
        cluster_obj.infrastructure_output = infra_output
        db.commit()

        # Simulate Ansible configuration
        update_status(db, cluster_id, ClusterStatus.CONFIGURING)
        add_log(db, cluster_id, "Starting Ansible configuration management", source="ansible")
        
        playbooks = [
            ("install_java.yml", "Installing Java 11 on all nodes"),
            ("install_hadoop.yml", f"Installing Hadoop {cluster.hadoop_version}"),
            ("install_spark.yml", f"Installing Spark {cluster.spark_version}"),
            ("configure_cluster.yml", "Configuring cluster settings and HDFS"),
            ("start_services.yml", "Starting Hadoop and Spark services"),
        ]

        for playbook, description in playbooks:
            add_log(db, cluster_id, f"Running playbook: {playbook} — {description}", source="ansible")
            time.sleep(2)
            add_log(db, cluster_id, f"✓ {playbook} completed successfully", source="ansible")

        update_status(db, cluster_id, ClusterStatus.RUNNING)
        add_log(db, cluster_id, f"🚀 Cluster '{cluster.name}' is now RUNNING!", level="INFO", source="system")
        add_log(db, cluster_id, f"HDFS NameNode UI: http://172.20.0.10:9870", source="system")
        add_log(db, cluster_id, f"Spark Master UI: http://172.20.0.10:8080", source="system")

        return {"status": "success", "cluster_id": cluster_id}

    except Exception as e:
        add_log(db, cluster_id, f"ERROR: {str(e)}", level="ERROR", source="system")
        update_status(db, cluster_id, ClusterStatus.FAILED)
        raise
    finally:
        db.close()

@celery_app.task(bind=True, name="destroy_cluster")
def destroy_cluster_task(self, cluster_id: int):
    db = SessionLocal()
    try:
        cluster = db.query(Cluster).filter(Cluster.id == cluster_id).first()
        if not cluster:
            return {"error": "Cluster not found"}

        add_log(db, cluster_id, f"Starting teardown for cluster '{cluster.name}'", source="celery")

        add_log(db, cluster_id, "Stopping Hadoop and Spark services...", source="ansible")
        time.sleep(2)
        add_log(db, cluster_id, "Running: terraform destroy -auto-approve", source="terraform")
        time.sleep(2)
        add_log(db, cluster_id, "Destroying worker nodes...", source="terraform")
        time.sleep(2)
        add_log(db, cluster_id, "Destroying master nodes...", source="terraform")
        time.sleep(1)
        add_log(db, cluster_id, "Destroying network resources...", source="terraform")
        time.sleep(1)
        add_log(db, cluster_id, "Terraform destroy complete.", source="terraform")

        update_status(db, cluster_id, ClusterStatus.DESTROYED)
        add_log(db, cluster_id, f"Cluster '{cluster.name}' has been destroyed.", source="system")

        return {"status": "destroyed", "cluster_id": cluster_id}

    except Exception as e:
        add_log(db, cluster_id, f"ERROR during destroy: {str(e)}", level="ERROR", source="system")
        update_status(db, cluster_id, ClusterStatus.FAILED)
        raise
    finally:
        db.close()

def generate_tfvars(cluster) -> dict:
    return {
        "cluster_name": cluster.name,
        "master_node_count": cluster.master_nodes,
        "worker_node_count": cluster.worker_nodes,
        "hadoop_version": cluster.hadoop_version,
        "spark_version": cluster.spark_version,
        "cpu_per_node": cluster.cpu_per_node,
        "memory_per_node": cluster.memory_per_node,
        "network_name": f"net-{cluster.name}",
    }