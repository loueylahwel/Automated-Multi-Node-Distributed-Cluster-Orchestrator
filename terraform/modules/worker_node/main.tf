variable "cluster_name" {}
variable "node_count" { default = 2 }
variable "hadoop_version" {}
variable "spark_version" {}
variable "network_name" {}
variable "cpu_per_node" { default = 2 }
variable "memory_per_node" { default = "4g" }

resource "docker_container" "worker" {
  count = var.node_count
  name  = "${var.cluster_name}-worker-${count.index}"
  image = "apache/hadoop:3"

  networks_advanced {
    name = var.network_name
  }

  env = [
    "HADOOP_ROLE=datanode",
    "SPARK_VERSION=${var.spark_version}",
  ]

  memory     = 4096
  cpu_shares = 512
}

output "node_ips" {
  value = [for c in docker_container.worker : c.name]
}
