# ITL Documentation Hub Helm Chart

This Helm chart deploys the ITL Documentation Hub, a central platform where different documentation sites can self-register via API and be displayed in a unified interface.

## Architecture

The chart deploys two main components:

1. **Frontend** - MkDocs Material-based website serving the central documentation hub
2. **API** - Node.js/Express REST API for site registration and management

## Prerequisites

- Kubernetes 1.19+
- Helm 3.0+
- Traefik 2.x (for ingress)
- PostgreSQL (optional, can use internal chart dependency)

## Installation

### Quick Start (Development)

```bash
# Add dependencies
helm dependency update charts/docs-hub

# Install with development values
helm install docs-hub charts/docs-hub -f charts/docs-hub/values/development.yaml
```

### Production Installation

```bash
# Install with production values
helm install docs-hub charts/docs-hub -f charts/docs-hub/values/production.yaml
```

## Configuration

### Core Values

| Parameter | Description | Default |
|-----------|-------------|---------|
| `frontend.enabled` | Enable frontend deployment | `true` |
| `api.enabled` | Enable API deployment | `true` |
| `persistence.enabled` | Enable persistent storage | `true` |
| `postgresql.enabled` | Enable PostgreSQL database | `true` |

### Frontend Configuration

| Parameter | Description | Default |
|-----------|-------------|---------|
| `frontend.replicaCount` | Number of frontend replicas | `2` |
| `frontend.image.repository` | Frontend image repository | `ghcr.io/itlusions/docs-hub-frontend` |
| `frontend.image.tag` | Frontend image tag | `"latest"` |
| `frontend.resources.limits.cpu` | CPU limit | `200m` |
| `frontend.resources.limits.memory` | Memory limit | `256Mi` |

### API Configuration

| Parameter | Description | Default |
|-----------|-------------|---------|
| `api.replicaCount` | Number of API replicas | `2` |
| `api.image.repository` | API image repository | `ghcr.io/itlusions/docs-hub-api` |
| `api.image.tag` | API image tag | `"latest"` |
| `api.env.NODE_ENV` | Node.js environment | `production` |
| `api.resources.limits.cpu` | CPU limit | `500m` |
| `api.resources.limits.memory` | Memory limit | `512Mi` |

### Security Configuration

| Parameter | Description | Default |
|-----------|-------------|---------|
| `secrets.api.jwtSecret` | JWT secret for API authentication | `""` |
| `secrets.api.adminPassword` | Admin password for API | `""` |
| `secrets.api.databaseUrl` | External database URL (optional) | `""` |

### Ingress Configuration

| Parameter | Description | Default |
|-----------|-------------|---------|
| `ingressRoute.enabled` | Enable Traefik IngressRoute | `true` |
| `ingressRoute.entryPoints` | Traefik entry points | `["websecure"]` |
| `ingressRoute.tls.secretName` | TLS certificate secret | `docs-tls-cert` |

## Usage

### Accessing the Documentation Hub

Once deployed, the documentation hub will be available at:
- Frontend: `https://your-domain/`
- API: `https://your-domain/api/`

### Registering Documentation Sites

Documentation sites can register themselves via the API:

```bash
curl -X POST https://your-domain/api/sites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "My Documentation",
    "description": "Documentation for my project",
    "url": "https://my-docs.example.com",
    "category": "Development",
    "tags": ["api", "documentation"]
  }'
```

### Environment-specific Deployments

The chart includes environment-specific value files:

- `values/development.yaml` - Development environment with relaxed security
- `values/production.yaml` - Production environment with enhanced security

## Monitoring

The chart includes ServiceMonitor resources for Prometheus monitoring when enabled:

```yaml
monitoring:
  serviceMonitor:
    enabled: true
    interval: 30s
```

## Persistence

The API component requires persistent storage for site registrations:

```yaml
persistence:
  enabled: true
  storageClass: "fast-ssd"
  size: 10Gi
```

## Database

By default, the chart deploys PostgreSQL as a dependency. For production, consider using an external managed database:

```yaml
postgresql:
  enabled: false

secrets:
  api:
    databaseUrl: "postgresql://user:pass@external-db:5432/docs_hub"
```

## Autoscaling

Both frontend and API support horizontal pod autoscaling:

```yaml
autoscaling:
  frontend:
    enabled: true
    minReplicas: 2
    maxReplicas: 10
    targetCPUUtilizationPercentage: 70
  api:
    enabled: true
    minReplicas: 2
    maxReplicas: 8
    targetCPUUtilizationPercentage: 60
```

## Troubleshooting

### Common Issues

1. **Pod startup failures**: Check resource limits and availability
2. **Database connection issues**: Verify PostgreSQL configuration and secrets
3. **Ingress not working**: Ensure Traefik is properly configured with correct entry points

### Debugging Commands

```bash
# Check pod status
kubectl get pods -l app.kubernetes.io/name=docs-hub

# Check logs
kubectl logs -l app.kubernetes.io/name=docs-hub -c frontend
kubectl logs -l app.kubernetes.io/name=docs-hub -c api

# Check services
kubectl get svc -l app.kubernetes.io/name=docs-hub

# Check ingress
kubectl get ingressroute -l app.kubernetes.io/name=docs-hub
```

## Upgrading

To upgrade the chart:

```bash
helm upgrade docs-hub charts/docs-hub -f charts/docs-hub/values/production.yaml
```

## Uninstalling

To uninstall the chart:

```bash
helm uninstall docs-hub
```

Note: This will not remove persistent volume claims. To remove them:

```bash
kubectl delete pvc -l app.kubernetes.io/name=docs-hub
```