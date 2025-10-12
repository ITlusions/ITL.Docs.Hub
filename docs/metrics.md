# Prometheus Metrics Guide

This document describes the Prometheus metrics available in the ITL Docs Hub API.

## Accessing Metrics

The metrics endpoint is available at:

```
http://localhost:3000/metrics
```

Example:
```bash
curl http://localhost:3000/metrics
```

## Available Metrics

### HTTP Metrics

#### `http_requests_total`
**Type:** Counter  
**Description:** Total number of HTTP requests  
**Labels:**
- `method` - HTTP method (GET, POST, PUT, DELETE)
- `route` - Request route/path
- `status_code` - HTTP response status code

**Example:**
```promql
# Total requests per second
rate(http_requests_total[5m])

# Requests by status code
sum by (status_code) (http_requests_total)
```

#### `http_request_duration_seconds`
**Type:** Histogram  
**Description:** Duration of HTTP requests in seconds  
**Labels:**
- `method` - HTTP method
- `route` - Request route/path
- `status_code` - HTTP response status code

**Example:**
```promql
# Average request duration
rate(http_request_duration_seconds_sum[5m]) / 
rate(http_request_duration_seconds_count[5m])

# 95th percentile request duration
histogram_quantile(0.95, 
  rate(http_request_duration_seconds_bucket[5m]))
```

### Application Metrics

#### `docs_hub_sites_total`
**Type:** Gauge  
**Description:** Total number of registered documentation sites

**Example:**
```promql
docs_hub_sites_total
```

#### `docs_hub_sites_healthy`
**Type:** Gauge  
**Description:** Number of healthy documentation sites

**Example:**
```promql
# Site health percentage
(docs_hub_sites_healthy / docs_hub_sites_total) * 100
```

#### `docs_hub_sites_by_category`
**Type:** Gauge  
**Description:** Number of sites per category  
**Labels:**
- `category` - Site category (Platform, Infrastructure, Tools, etc.)

**Example:**
```promql
# Sites per category
docs_hub_sites_by_category

# Top categories
topk(5, docs_hub_sites_by_category)
```

#### `docs_hub_site_pages_total`
**Type:** Gauge  
**Description:** Total number of documentation pages across all sites

**Example:**
```promql
docs_hub_site_pages_total
```

#### `docs_hub_health_check_duration_seconds`
**Type:** Histogram  
**Description:** Duration of site health checks in seconds  
**Labels:**
- `site_id` - Site identifier
- `site_name` - Site display name

**Example:**
```promql
# Average health check duration
rate(docs_hub_health_check_duration_seconds_sum[5m]) / 
rate(docs_hub_health_check_duration_seconds_count[5m])

# Slow health checks (>2 seconds)
rate(docs_hub_health_check_duration_seconds_bucket{le="2"}[5m])
```

#### `docs_hub_health_check_errors_total`
**Type:** Counter  
**Description:** Total number of health check errors  
**Labels:**
- `site_id` - Site identifier
- `site_name` - Site display name

**Example:**
```promql
# Error rate per site
rate(docs_hub_health_check_errors_total[5m])

# Sites with most errors
topk(5, docs_hub_health_check_errors_total)
```

### Node.js Default Metrics

The API also exposes standard Node.js metrics:

- `process_cpu_user_seconds_total` - User CPU time
- `process_cpu_system_seconds_total` - System CPU time
- `process_resident_memory_bytes` - Resident memory size
- `process_heap_bytes` - Heap size
- `nodejs_eventloop_lag_seconds` - Event loop lag
- `nodejs_version_info` - Node.js version information
- And many more...

## Prometheus Configuration

### Scrape Configuration

Add this to your Prometheus configuration:

```yaml
scrape_configs:
  - job_name: 'docs-hub-api'
    static_configs:
      - targets: ['docs-hub-api:3000']
    metrics_path: '/metrics'
    scrape_interval: 30s
    scrape_timeout: 10s
```

### Kubernetes ServiceMonitor

If using the Helm chart with Prometheus Operator:

```yaml
serviceMonitor:
  enabled: true
  interval: 30s
  scrapeTimeout: 10s
```

This automatically creates a ServiceMonitor resource that Prometheus will discover.

## Grafana Dashboards

### Example Dashboard Queries

**Overview Panel:**
```promql
# Total Sites
docs_hub_sites_total

# Healthy Sites
docs_hub_sites_healthy

# Total Pages
docs_hub_site_pages_total
```

**Site Health Panel:**
```promql
# Health Percentage
(docs_hub_sites_healthy / docs_hub_sites_total) * 100
```

**Request Rate Panel:**
```promql
# Requests per second
sum(rate(http_requests_total[5m]))

# By route
sum by (route) (rate(http_requests_total[5m]))
```

**Error Rate Panel:**
```promql
# HTTP errors (4xx, 5xx)
sum(rate(http_requests_total{status_code=~"[45].."}[5m]))

# Health check errors
sum(rate(docs_hub_health_check_errors_total[5m]))
```

**Latency Panel:**
```promql
# Average latency
rate(http_request_duration_seconds_sum[5m]) / 
rate(http_request_duration_seconds_count[5m])

# 95th percentile
histogram_quantile(0.95, 
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le))
```

## Alert Rules

### Example Alert Rules

```yaml
groups:
  - name: docs_hub_alerts
    interval: 30s
    rules:
      # High error rate
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status_code=~"5.."}[5m])) /
          sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value | humanizePercentage }}"

      # Low site health
      - alert: LowSiteHealth
        expr: |
          (docs_hub_sites_healthy / docs_hub_sites_total) < 0.8
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Low documentation site health"
          description: "Only {{ $value | humanizePercentage }} of sites are healthy"

      # Health check failures
      - alert: HealthCheckFailures
        expr: |
          rate(docs_hub_health_check_errors_total[5m]) > 0.1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High health check failure rate"
          description: "{{ $labels.site_name }} health checks failing"

      # High latency
      - alert: HighLatency
        expr: |
          histogram_quantile(0.95,
            sum(rate(http_request_duration_seconds_bucket[5m])) by (le)
          ) > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High API latency"
          description: "95th percentile latency is {{ $value }}s"
```

## Best Practices

1. **Scrape Interval**: Use 30s for most use cases, 15s for high-traffic environments
2. **Retention**: Configure appropriate retention based on your needs (default 15 days)
3. **Labels**: Avoid high-cardinality labels (e.g., user IDs, unique URLs)
4. **Alerts**: Set appropriate thresholds and for durations to avoid alert fatigue
5. **Dashboards**: Create focused dashboards for different audiences (ops, devs, business)

## Troubleshooting

### Metrics Not Appearing

1. Check if the metrics endpoint is accessible:
   ```bash
   curl http://localhost:3000/metrics
   ```

2. Verify Prometheus is scraping the target:
   - Go to Prometheus UI → Status → Targets
   - Check if the docs-hub-api target is UP

3. Check ServiceMonitor configuration (if using Prometheus Operator):
   ```bash
   kubectl get servicemonitor -n <namespace>
   kubectl describe servicemonitor docs-hub-api -n <namespace>
   ```

### High Cardinality Issues

If you notice performance issues:

1. Check metric cardinality:
   ```promql
   count({__name__=~".+"})
   ```

2. Identify high-cardinality metrics:
   ```promql
   topk(10, count by (__name__)({__name__=~".+"}))
   ```

3. Review and optimize label usage in the application

## References

- [Prometheus Documentation](https://prometheus.io/docs/)
- [Prometheus Best Practices](https://prometheus.io/docs/practices/)
- [prom-client Documentation](https://github.com/siimon/prom-client)
- [Grafana Dashboards](https://grafana.com/grafana/dashboards/)
