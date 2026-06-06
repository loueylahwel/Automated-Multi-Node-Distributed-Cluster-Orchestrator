# Architecture Diagram

```mermaid
graph TB
    subgraph "Browser"
        UI["React UI (Port 5173)"]
    end

    subgraph "API Layer (Port 8000)"
        API["FastAPI\n/clusters\n/auth"]
        Auth["JWT Auth\n+ RBAC"]
    end

    subgraph "Persistence"
        PG[("PostgreSQL\nClusters\nUsers\nLogs")]
        RD[("Redis\nTask Queue")]
    end

    subgraph "Async Workers"
        CW["Celery Worker\ncreate_cluster\ndestroy_cluster"]
        FL["Flower\nMonitor (5555)"]
    end

    subgraph "Infrastructure Pipeline"
        TF["Terraform\nnetwork\nmaster_node\nworker_node\nstorage"]
        AN["Ansible\ninstall_java\ninstall_hadoop\ninstall_spark\nstart_services"]
    end

    subgraph "Simulated Cluster (Docker)"
        HM["Hadoop Master\nNameNode + YARN"]
        HW1["Hadoop Worker 1\nDataNode"]
        HW2["Hadoop Worker 2\nDataNode"]
        SP["Spark Master\n+ History Server"]
    end

    subgraph "Monitoring"
        PR["Prometheus\n(Port 9090)"]
        GR["Grafana\n(Port 3001)"]
    end

    UI -->|REST + JWT| API
    API --> Auth
    API --> PG
    API -->|enqueue| RD
    RD -->|consume| CW
    CW --> PG
    CW -->|tf init/apply| TF
    TF --> HM
    TF --> HW1
    TF --> HW2
    CW -->|playbooks| AN
    AN --> HM
    AN --> HW1
    AN --> HW2
    HM --> SP
    CW -.-> FL
    PR -->|scrape| API
    PR -->|scrape| CW
    GR -->|query| PR

    style UI fill:#1c2330,stroke:#388bfd,color:#e6edf3
    style API fill:#1c2330,stroke:#3fb950,color:#e6edf3
    style CW fill:#1c2330,stroke:#f0883e,color:#e6edf3
    style TF fill:#1c2330,stroke:#a371f7,color:#e6edf3
    style AN fill:#1c2330,stroke:#d29922,color:#e6edf3
    style HM fill:#1c2330,stroke:#3fb950,color:#e6edf3
    style GR fill:#1c2330,stroke:#f0883e,color:#e6edf3
```

## Data Flow: Cluster Creation

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as FastAPI
    participant DB as PostgreSQL
    participant Q as Redis Queue
    participant W as Celery Worker
    participant TF as Terraform
    participant AN as Ansible
    participant DC as Docker Cluster

    User->>UI: Fill form + click Deploy
    UI->>API: POST /api/clusters/
    API->>DB: INSERT cluster (status=pending)
    API->>Q: enqueue create_cluster task
    API-->>UI: 200 {id, status: "pending"}
    UI->>UI: Poll /clusters/{id} every 3s

    Q->>W: Dispatch task
    W->>DB: UPDATE status=provisioning
    W->>TF: terraform init
    W->>TF: terraform apply
    TF->>DC: Create network + containers
    DC-->>TF: IPs, container IDs
    TF-->>W: Output JSON
    W->>DB: Save infrastructure_output

    W->>DB: UPDATE status=configuring
    W->>AN: install_java.yml
    AN->>DC: apt install openjdk-11
    W->>AN: install_hadoop.yml
    AN->>DC: Download + extract Hadoop
    W->>AN: install_spark.yml
    AN->>DC: Download + extract Spark
    W->>AN: configure_cluster.yml
    AN->>DC: Write config XMLs
    W->>AN: start_services.yml
    AN->>DC: hdfs namenode + yarn

    W->>DB: UPDATE status=running
    W->>DB: INSERT logs (all steps)

    UI->>API: GET /clusters/{id}
    API-->>UI: {status: "running", ...}
    UI->>UI: Show green RUNNING badge
```
