# API Documentation

## Base URL
```
http://localhost:8000/api
```

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header.

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "username": "john",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "user"
}
```
**Response 200:**
```json
{
  "id": 2,
  "username": "john",
  "email": "john@example.com",
  "role": "user",
  "created_at": "2024-01-01T12:00:00Z"
}
```

### Login
```http
POST /auth/token
Content-Type: application/x-www-form-urlencoded

username=admin&password=admin123
```
**Response 200:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

---

## Clusters

### Create Cluster
```http
POST /clusters/
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "prod-cluster",
  "master_nodes": 1,
  "worker_nodes": 3,
  "hadoop_version": "3.3.6",
  "spark_version": "3.5.0",
  "cpu_per_node": 4,
  "memory_per_node": "8g"
}
```
**Response 200** — Returns cluster object with `status: "pending"`. Provisioning runs asynchronously.

### List Clusters
```http
GET /clusters/
Authorization: Bearer <token>
```
Returns all clusters owned by the current user. Admins see all clusters.

### Get Cluster
```http
GET /clusters/{id}
Authorization: Bearer <token>
```
**Cluster Status Values:**

| Status | Description |
|--------|-------------|
| `pending` | Task queued, not yet started |
| `provisioning` | Terraform running |
| `configuring` | Ansible running |
| `running` | Cluster fully operational |
| `destroying` | Terraform destroy running |
| `destroyed` | All resources removed |
| `failed` | Error occurred |

### Destroy Cluster
```http
DELETE /clusters/{id}
Authorization: Bearer <token>
```
Triggers async teardown. Returns cluster with `status: "destroying"`.

### Get Cluster Logs
```http
GET /clusters/{id}/logs
Authorization: Bearer <token>
```
**Response:**
```json
[
  {
    "id": 1,
    "cluster_id": 5,
    "level": "INFO",
    "message": "Starting provisioning for cluster 'prod-cluster'",
    "source": "celery",
    "created_at": "2024-01-01T12:00:00Z"
  },
  {
    "id": 2,
    "cluster_id": 5,
    "level": "INFO",
    "message": "Running: terraform init",
    "source": "terraform",
    "created_at": "2024-01-01T12:00:02Z"
  }
]
```

**Log Sources:**

| Source | Color | Meaning |
|--------|-------|---------|
| `celery` | Orange | Task orchestration |
| `terraform` | Blue | IaC operations |
| `ansible` | Purple | Config management |
| `system` | Green | Platform messages |

---

## Error Responses

All errors follow this format:
```json
{
  "detail": "Error message here"
}
```

| Code | Meaning |
|------|---------|
| 400 | Bad request (e.g. name conflict) |
| 401 | Missing or invalid token |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 422 | Validation error |
