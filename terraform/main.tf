terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

variable "cluster_name" {}
variable "master_node_count" { default = 1 }
variable "worker_node_count" { default = 2 }
variable "hadoop_version"    { default = "3.3.6" }
variable "spark_version"     { default = "3.5.0" }
variable "cpu_per_node"      { default = 2 }
variable "memory_per_node"   { default = "4g" }
variable "network_name"      {}

module "network" {
  source       = "./modules/network"
  network_name = var.network_name
}

module "security_group" {
  source       = "./modules/security_group"
  cluster_name = var.cluster_name
}

module "storage" {
  source       = "./modules/storage"
  cluster_name = var.cluster_name
}

module "master_node" {
  source          = "./modules/master_node"
  cluster_name    = var.cluster_name
  node_count      = var.master_node_count
  hadoop_version  = var.hadoop_version
  spark_version   = var.spark_version
  network_name    = module.network.network_name
  cpu_per_node    = var.cpu_per_node
  memory_per_node = var.memory_per_node
  depends_on      = [module.network, module.storage]
}

module "worker_node" {
  source          = "./modules/worker_node"
  cluster_name    = var.cluster_name
  node_count      = var.worker_node_count
  hadoop_version  = var.hadoop_version
  spark_version   = var.spark_version
  network_name    = module.network.network_name
  cpu_per_node    = var.cpu_per_node
  memory_per_node = var.memory_per_node
  depends_on      = [module.master_node]
}

output "master_ips" {
  value = module.master_node.node_ips
}

output "worker_ips" {
  value = module.worker_node.node_ips
}
