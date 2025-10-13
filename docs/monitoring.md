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

## Grafana Dashboards

The ITL Documentation Hub includes pre-built Grafana dashboards for comprehensive monitoring and visualization of all metrics described above.

### Main Dashboard: ITL Documentation Hub - API Monitoring

**Dashboard URL:** [ITL Documentation Hub - API Monitoring](https://grafana.dev.itlusions.nl/d/itl-docs-hub-api/itl-documentation-hub-api-monitoring)

#### Overview Section

![ITL Documentation Hub Dashboard Overview](assets/images/itl-docs-hub-grafana-dashboard.png)

**Key Monitoring Panels:**

1. **HTTP Status Codes (5m rate)** - Visual pie chart showing distribution of HTTP response codes
   - Tracks 200 (success), 304 (not modified), and error responses
   - Uses `rate(http_requests_total[5m])` with status code grouping

2. **Documentation Sites** - Site registry health overview
   - **Total Sites**: Count of registered documentation sites
   - **Healthy Sites**: Sites passing health checks
   - Uses `docs_hub_sites_total` and `docs_hub_sites_healthy` metrics

3. **HTTP Request Rate by Method** - Request volume analysis
   - Breakdown by GET, POST, PUT, DELETE methods
   - Uses `rate(http_requests_total[5m])` grouped by method

4. **Response Time Percentiles** - Latency performance tracking
   - Displays 50th, 95th, and 99th percentile response times
   - Uses `http_request_duration_seconds` histogram buckets

#### Performance Monitoring Section

![ITL Documentation Hub Performance Metrics](assets/images/itl-docs-hub-grafana-performance-metrics.png)

**Resource Monitoring Panels:**

5. **Average Response Time** - Trend analysis of API response times
   - Multiple time series for different endpoints
   - Calculated using `rate(http_request_duration_seconds_sum[5m]) / rate(http_request_duration_seconds_count[5m])`

6. **Documentation Pages** - Content metrics
   - Total documentation pages across all registered sites
   - Uses `docs_hub_site_pages_total` metric

7. **Request Patterns** - Endpoint usage analysis
   - Traffic distribution across key endpoints:
     - `/api/health` - Health check requests
     - `/api/sites` - Site management requests  
     - `/metrics` - Prometheus scraping requests
   - Error rate tracking for troubleshooting

8. **Memory Usage** - Node.js application memory monitoring
   - **Resident Memory**: Physical memory used by the process
   - **Heap Used**: JavaScript heap memory usage
   - **Heap Total**: Total allocated heap memory
   - Uses `process_resident_memory_bytes` and heap metrics

9. **CPU Usage** - System resource utilization
   - **User CPU %**: CPU time spent in user space
   - **System CPU %**: CPU time spent in kernel space  
   - **Total CPU %**: Combined CPU utilization
   - Uses `rate(process_cpu_user_seconds_total[5m])` and `rate(process_cpu_system_seconds_total[5m])`

### Dashboard Configuration

**Access Information:**
- **URL**: https://grafana.dev.itlusions.nl/d/itl-docs-hub-api/itl-documentation-hub-api-monitoring
- **Data Source**: ITL Prometheus (`itl-prometheus`)
- **Refresh Rate**: 30 seconds
- **Default Time Range**: Last 1 hour
- **Time Zone**: Europe/Amsterdam (CEST)
- **Tags**: `api`, `docs-hub`, `itlusions`, `monitoring`

**Dashboard Features:**
- **Interactive Navigation**: Direct links to Documentation Hub, Metrics Endpoint, and Monitoring Guide
- **Real-time Updates**: 30-second auto-refresh for live monitoring
- **Responsive Design**: Optimized for desktop and mobile viewing
- **Time Range Controls**: Configurable time windows with quick selectors
- **Drill-down Capabilities**: Click on metrics for detailed analysis

### PromQL Queries Used

The dashboard uses the following key PromQL queries:

**HTTP Request Rate:**
```promql
sum(rate(http_requests_total[5m])) by (method)
```

**Error Rate:**
```promql
sum(rate(http_requests_total{status_code=~"4..|5.."}[5m])) / 
sum(rate(http_requests_total[5m])) * 100
```

**Response Time 95th Percentile:**
```promql
histogram_quantile(0.95, 
  rate(http_request_duration_seconds_bucket[5m])
)
```

**Memory Usage:**
```promql
process_resident_memory_bytes / 1024 / 1024
```

**CPU Usage Percentage:**
```promql
rate(process_cpu_user_seconds_total[5m]) * 100
```

### Setting Up Additional Dashboards

To create custom dashboards or modify existing ones:

1. **Access Grafana**: Navigate to the Grafana instance
2. **Import Dashboard**: Use the dashboard JSON from the repository
3. **Configure Data Source**: Point to your Prometheus instance
4. **Customize Panels**: Modify queries and visualizations as needed

### Alerting Rules

Consider setting up Grafana alerts for:

- **High Error Rate**: `> 5%` error responses
- **High Response Time**: `> 1000ms` 95th percentile
- **Memory Usage**: `> 512MB` resident memory
- **CPU Usage**: `> 80%` sustained CPU usage
- **Site Health**: Any site failing health checks

For alert configuration examples, see the [Alerting Guide](alerting.md).

## References

- [Prometheus Documentation](https://prometheus.io/docs/)
- [Prometheus Best Practices](https://prometheus.io/docs/practices/)
- [prom-client Documentation](https://github.com/siimon/prom-client)
- [Grafana Dashboards](https://grafana.com/grafana/dashboards/)
