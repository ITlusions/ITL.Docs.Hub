# ITL Documentation Hub - Monitoring

This directory contains monitoring and observability configurations for the ITL Documentation Hub.

## 📊 Grafana Dashboard

### Overview

The Grafana dashboard (`grafana-dashboard.json`) provides comprehensive monitoring for the ITL Documentation Hub API with the following panels:

#### HTTP Metrics
- **HTTP Status Codes** - Distribution of response codes (pie chart)
- **HTTP Request Rate** - Requests per second by HTTP method
- **Average Response Time** - Mean response time over time
- **Response Time Percentiles** - 50th, 95th, and 99th percentiles

#### Application Metrics
- **Documentation Sites** - Total and healthy site counts
- **Sites by Category** - Distribution of sites across categories
- **Health Check Performance** - Duration and error rates

#### System Metrics
- **Memory Usage** - Process memory, heap usage
- **CPU Usage** - User and system CPU percentage

### Installation

#### Option 1: Import via Grafana UI

1. Open your Grafana instance
2. Navigate to **"+" → Import**
3. Upload the `grafana-dashboard.json` file
4. Select your Prometheus data source
5. Click **Import**

#### Option 2: Import via API

```bash
curl -X POST \
  http://your-grafana-url/api/dashboards/db \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d @monitoring/grafana-dashboard.json
```

#### Option 3: Kubernetes ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: docs-hub-dashboard
  namespace: monitoring
  labels:
    grafana_dashboard: "1"
data:
  docs-hub-api.json: |
    # Paste the contents of grafana-dashboard.json here
```

### Configuration

#### Data Source Requirements

The dashboard expects a Prometheus data source with:
- **Job Label**: `docs-hub-api`
- **Scrape Target**: `https://docs.itlusions.com/metrics`

#### Prometheus Configuration

Add this job to your `prometheus.yml`:

```yaml
scrape_configs:
  - job_name: 'docs-hub-api'
    metrics_path: '/metrics'
    scheme: 'https'
    static_configs:
      - targets:
          - 'docs.itlusions.com'
    scrape_interval: 30s
    scrape_timeout: 10s
```

#### ServiceMonitor (if using Prometheus Operator)

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: docs-hub-api
  namespace: itl-docs-hub
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: docs-hub
      app.kubernetes.io/component: api
  endpoints:
    - port: metrics
      path: /metrics
      interval: 30s
```

## 🎯 Key Metrics

### HTTP Performance
- `http_requests_total` - Request count by method, route, status
- `http_request_duration_seconds` - Response time histogram

### Application Health
- `docs_hub_sites_total` - Total registered documentation sites
- `docs_hub_sites_healthy` - Number of healthy sites
- `docs_hub_sites_by_category` - Sites grouped by category
- `docs_hub_site_pages_total` - Total documentation pages

### Health Checks
- `docs_hub_health_check_duration_seconds` - Health check timing
- `docs_hub_health_check_errors_total` - Health check failures

### System Resources
- `process_resident_memory_bytes` - Process memory usage
- `process_cpu_*_seconds_total` - CPU time usage
- `nodejs_heap_size_*_bytes` - Node.js heap statistics

## 🚨 Alerting

### Recommended Alerts

#### High Error Rate
```yaml
- alert: DocsHubHighErrorRate
  expr: |
    (
      sum(rate(http_requests_total{job="docs-hub-api",status_code=~"5.."}[5m]))
      /
      sum(rate(http_requests_total{job="docs-hub-api"}[5m]))
    ) > 0.05
  for: 2m
  labels:
    severity: warning
  annotations:
    summary: "High error rate in Documentation Hub API"
    description: "Error rate is {{ $value | humanizePercentage }} over the last 5 minutes"
```

#### High Response Time
```yaml
- alert: DocsHubHighLatency
  expr: |
    histogram_quantile(0.95,
      rate(http_request_duration_seconds_bucket{job="docs-hub-api"}[5m])
    ) > 0.5
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "High response time in Documentation Hub API"
    description: "95th percentile latency is {{ $value }}s over the last 5 minutes"
```

#### Site Health Issues
```yaml
- alert: DocsHubUnhealthySites
  expr: |
    (
      docs_hub_sites_healthy{job="docs-hub-api"}
      /
      docs_hub_sites_total{job="docs-hub-api"}
    ) < 0.8
  for: 5m
  labels:
    severity: critical
  annotations:
    summary: "Documentation sites are unhealthy"
    description: "Only {{ $value | humanizePercentage }} of sites are healthy"
```

#### Memory Usage
```yaml
- alert: DocsHubHighMemoryUsage
  expr: |
    process_resident_memory_bytes{job="docs-hub-api"} > 500 * 1024 * 1024
  for: 10m
  labels:
    severity: warning
  annotations:
    summary: "High memory usage in Documentation Hub API"
    description: "Memory usage is {{ $value | humanizeBytes }}"
```

## 🔧 Troubleshooting

### Dashboard Not Loading
1. **Check data source**: Ensure Prometheus is configured correctly
2. **Verify job name**: Confirm `docs-hub-api` job exists in Prometheus
3. **Check metrics**: Visit `/metrics` endpoint directly
4. **Time range**: Ensure sufficient data exists for selected time range

### Missing Metrics
1. **Scrape status**: Check Prometheus targets page
2. **Network connectivity**: Verify Prometheus can reach the API
3. **Service discovery**: Confirm ServiceMonitor configuration
4. **Labels**: Ensure job labels match dashboard queries

### Performance Issues
1. **Query complexity**: Some queries may be resource-intensive
2. **Time range**: Reduce time range for better performance
3. **Refresh rate**: Consider increasing refresh interval
4. **Data retention**: Check Prometheus retention settings

## 📚 Related Documentation

- [Monitoring Guide](https://docs.itlusions.com/monitoring/) - Complete metrics documentation
- [API Documentation](https://docs.itlusions.com/api/) - API endpoints and usage
- [Prometheus Metrics](https://docs.itlusions.com/metrics) - Raw metrics endpoint

## 🎨 Dashboard Features

- **Dark theme** optimized for monitoring environments
- **Auto-refresh** every 30 seconds
- **Amsterdam timezone** for local time display
- **Responsive design** works on desktop and mobile
- **Quick links** to documentation and metrics
- **Variable support** for data source selection

## 🔄 Updates

To update the dashboard:
1. Modify `grafana-dashboard.json`
2. Re-import via Grafana UI or API
3. Version control changes in this repository

## 📈 Metrics Retention

- **Scrape interval**: 30 seconds
- **Evaluation interval**: 15 seconds (for alerting)
- **Retention**: Depends on Prometheus configuration
- **High availability**: Consider Prometheus HA setup for production