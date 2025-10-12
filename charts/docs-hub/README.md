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

The chart includes built-in Prometheus metrics support for comprehensive monitoring.

### ServiceMonitor for Prometheus

The chart includes a ServiceMonitor resource that automatically configures Prometheus to scrape metrics from the API:

```yaml
serviceMonitor:
  enabled: true
  interval: 30s
  scrapeTimeout: 10s
  labels: {}
  namespace: ""  # Leave empty to use the same namespace as the chart
```

### Available Metrics

The API exposes Prometheus metrics at the `/metrics` endpoint:

**HTTP Metrics:**
- `http_requests_total` - Total HTTP requests by method, route, and status
- `http_request_duration_seconds` - HTTP request duration histogram

**Application Metrics:**
- `docs_hub_sites_total` - Total number of registered documentation sites
- `docs_hub_sites_healthy` - Number of healthy sites
- `docs_hub_sites_by_category{category}` - Sites per category
- `docs_hub_site_pages_total` - Total documentation pages
- `docs_hub_health_check_duration_seconds` - Health check duration histogram
- `docs_hub_health_check_errors_total` - Health check errors counter

**Node.js Metrics:**
- Process CPU, memory, event loop lag, and other runtime metrics

### Grafana Dashboards

You can create Grafana dashboards to visualize these metrics. Example queries:

```promql
# Total number of sites
docs_hub_sites_total

# Site health percentage
(docs_hub_sites_healthy / docs_hub_sites_total) * 100

# Request rate
rate(http_requests_total[5m])

# Average health check duration
rate(docs_hub_health_check_duration_seconds_sum[5m]) / 
rate(docs_hub_health_check_duration_seconds_count[5m])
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