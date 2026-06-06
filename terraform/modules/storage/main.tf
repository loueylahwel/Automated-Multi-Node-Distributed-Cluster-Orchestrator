variable "cluster_name" {}

resource "docker_volume" "hdfs_data" {
  name = "${var.cluster_name}-hdfs-data"
}

resource "docker_volume" "spark_logs" {
  name = "${var.cluster_name}-spark-logs"
}

output "hdfs_volume" {
  value = docker_volume.hdfs_data.name
}

output "spark_logs_volume" {
  value = docker_volume.spark_logs.name
}
