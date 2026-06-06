variable "cluster_name" {}
variable "node_count" { default = 1 }
variable "hadoop_version" {}
variable "spark_version" {}
variable "network_name" {}
variable "cpu_per_node" { default = 2 }
variable "memory_per_node" { default = "4g" }

resource "docker_container" "master" {
  count = var.node_count
  name  = "${var.cluster_name}-master-${count.index}"
  image = "apache/hadoop:3"

  networks_advanced {
    name = var.network_name
  }

  env = [
    "HADOOP_ROLE=namenode",
    "SPARK_VERSION=${var.spark_version}",
  ]

  ports {
    internal = 9870
    external = 9870 + count.index
  }

  memory = 4096
  cpu_shares = 512
}

output "node_ips" {
  value = [for c in docker_container.master : c.name]
}
