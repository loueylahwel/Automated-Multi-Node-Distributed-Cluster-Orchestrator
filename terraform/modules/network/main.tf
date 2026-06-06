variable "network_name" {}

resource "docker_network" "cluster_network" {
  name   = var.network_name
  driver = "bridge"
  ipam_config {
    subnet = "172.20.0.0/16"
  }
}

output "network_name" {
  value = docker_network.cluster_network.name
}
