variable "cluster_name" {}

# Placeholder for firewall/security group rules
# In a cloud environment, this would define ingress/egress rules

locals {
  allowed_ports = [9870, 8080, 8088, 19888, 4040]
  cluster_tag   = "cluster-${var.cluster_name}"
}

output "sg_id" {
  value = local.cluster_tag
}
