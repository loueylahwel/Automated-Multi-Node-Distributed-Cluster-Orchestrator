export type ClusterStatus =
  | 'pending'
  | 'provisioning'
  | 'configuring'
  | 'running'
  | 'destroying'
  | 'destroyed'
  | 'failed'

export interface Cluster {
  id: number
  name: string
  status: ClusterStatus
  master_nodes: number
  worker_nodes: number
  hadoop_version: string
  spark_version: string
  cpu_per_node: number
  memory_per_node: string
  celery_task_id: string | null
  infrastructure_output: any | null
  owner_id: number
  created_at: string
  updated_at: string | null
}

export interface ClusterLog {
  id: number
  cluster_id: number
  level: 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG'
  message: string
  source: string
  created_at: string
}

export interface User {
  id: number
  username: string
  email: string
  role: 'admin' | 'user'
  created_at: string
}
