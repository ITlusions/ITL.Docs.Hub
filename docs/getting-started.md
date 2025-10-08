# Getting Started with ITL Documentation Hub

This guide walks you through setting up the ITL Documentation Hub and integrating your MkDocs sites with the central registry.

## 🎯 Overview

The ITL Documentation Hub is designed to be a lightweight landing page that aggregates documentation from multiple MkDocs sites. Each documentation project can register itself with the hub via a simple REST API.

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Documentation Hub"
        HUB[Landing Page]
        API[Registry API]
        DB[(Site Registry)]
    end
    
    subgraph "Individual MkDocs Sites"
        SITE1[Identity Platform Docs]
        SITE2[K8s Platform Docs]
        SITE3[Monitoring Docs]
        SITEN[Other Docs...]
    end
    
    subgraph "CI/CD Pipelines"
        GH1[GitHub Actions]
        GH2[GitHub Actions]
        GH3[GitHub Actions]
    end
    
    SITE1 --> GH1
    SITE2 --> GH2
    SITE3 --> GH3
    
    GH1 --> API
    GH2 --> API
    GH3 --> API
    
    API --> DB
    HUB --> API
    
    subgraph "Users"
        USER[Documentation Readers]
    end
    
    USER --> HUB
    USER --> SITE1
    USER --> SITE2
    USER --> SITE3

    classDef hub fill:#e3f2fd
    classDef sites fill:#e8f5e8
    classDef cicd fill:#fff3e0
    classDef users fill:#f3e5f5
    
    class HUB,API,DB hub
    class SITE1,SITE2,SITE3,SITEN sites
    class GH1,GH2,GH3 cicd
    class USER users
```

## 🚀 Quick Setup

### 1. Clone and Setup Hub

```bash
# Clone the documentation hub
git clone https://github.com/ITlusions/ITL.Docs.Hub.git
cd ITL.Docs.Hub

# Install dependencies
pip install -r requirements.txt

# Start development server
mkdocs serve
```

### 2. Deploy the Hub

The hub can be deployed using Docker:

```bash
# Build the Docker image
docker build -t itl-docs-hub .

# Run the container
docker run -p 80:80 itl-docs-hub
```

Or using docker-compose:

```bash
# Start all services
docker-compose up -d
```

### 3. Configure Documentation Registration

For each MkDocs site that should appear in the hub, add registration to your deployment pipeline:

```yaml
# .github/workflows/deploy.yml
- name: Register with Documentation Hub
  run: |
    curl -X POST https://docs.itlusions.com/api/register \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer ${{ secrets.DOCS_HUB_TOKEN }}" \
      -d '{
        "name": "My Documentation",
        "description": "Description of my documentation",
        "url": "https://docs.itlusions.com/my-docs/",
        "icon": "material/book",
        "category": "Platform",
        "tags": ["platform", "guide"],
        "version": "'"$GITHUB_REF_NAME"'",
        "repository": "'"$GITHUB_REPOSITORY"'",
        "commit": "'"$GITHUB_SHA"'"
      }'
```

## 📋 Integration Checklist

### For Hub Administrators

- [ ] Deploy the documentation hub
- [ ] Configure API authentication tokens
- [ ] Set up monitoring for the hub service
- [ ] Configure DNS and SSL certificates
- [ ] Test the registry API endpoints

### For Documentation Authors

- [ ] Add health check endpoint to your MkDocs site
- [ ] Configure registration in your CI/CD pipeline
- [ ] Test the registration API call
- [ ] Verify your site appears in the hub
- [ ] Set up automatic updates on deployment

## 🔧 Configuration Examples

### MkDocs Site Configuration

Add a health check page to your documentation:

```yaml
# mkdocs.yml
nav:
  - Home: index.md
  - Health: health.md
  # ... other pages
```

```markdown
<!-- docs/health.md -->
# Health Check

✅ **Status**: Online  
📄 **Pages**: 25  
🔢 **Version**: {{ config.site_version }}  
🕒 **Built**: {{ build_date }}  

This endpoint is used by the ITL Documentation Hub to monitor site availability.
```

### GitHub Actions Integration

Complete workflow example:

```yaml
name: Deploy Documentation

on:
  push:
    branches: [main]
    tags: ["v*"]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: my-org/my-docs

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        pip install -r requirements.txt
    
    - name: Build documentation
      run: |
        mkdocs build --strict
    
    - name: Build Docker image
      run: |
        docker build -t $REGISTRY/$IMAGE_NAME:$GITHUB_SHA .
        docker build -t $REGISTRY/$IMAGE_NAME:latest .
    
    - name: Push to registry
      run: |
        echo ${{ secrets.GITHUB_TOKEN }} | docker login $REGISTRY -u ${{ github.actor }} --password-stdin
        docker push $REGISTRY/$IMAGE_NAME:$GITHUB_SHA
        docker push $REGISTRY/$IMAGE_NAME:latest
    
    - name: Deploy to Kubernetes
      run: |
        # Your deployment commands here
        kubectl set image deployment/my-docs my-docs=$REGISTRY/$IMAGE_NAME:$GITHUB_SHA
    
    - name: Register with Documentation Hub
      if: success()
      run: |
        curl -X POST https://docs.itlusions.com/api/register \
          -H "Content-Type: application/json" \
          -H "Authorization: Bearer ${{ secrets.DOCS_HUB_TOKEN }}" \
          -d '{
            "name": "My Documentation",
            "description": "Comprehensive documentation for my platform",
            "url": "https://docs.itlusions.com/my-docs/",
            "icon": "material/book",
            "category": "Platform",
            "tags": ["platform", "api", "guide"],
            "version": "'$GITHUB_REF_NAME'",
            "repository": "'$GITHUB_REPOSITORY'",
            "commit": "'$GITHUB_SHA'",
            "health_check": "https://docs.itlusions.com/my-docs/health"
          }' \
          --fail-with-body
```

### Helm Chart Integration

For Kubernetes deployments using Helm:

```yaml
# templates/post-install-hook.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: {{ include "my-docs.fullname" . }}-register
  annotations:
    "helm.sh/hook": post-install,post-upgrade
    "helm.sh/hook-weight": "1"
    "helm.sh/hook-delete-policy": hook-succeeded
spec:
  template:
    spec:
      restartPolicy: OnFailure
      containers:
      - name: register
        image: curlimages/curl:latest
        command:
        - /bin/sh
        - -c
        - |
          curl -X POST https://docs.itlusions.com/api/register \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $DOCS_HUB_TOKEN" \
            -d '{
              "name": "{{ .Values.site.name }}",
              "description": "{{ .Values.site.description }}",
              "url": "{{ .Values.site.url }}",
              "icon": "{{ .Values.site.icon }}",
              "category": "{{ .Values.site.category }}",
              "version": "{{ .Chart.AppVersion }}"
            }'
        env:
        - name: DOCS_HUB_TOKEN
          valueFrom:
            secretKeyRef:
              name: docs-hub-token
              key: token
```

## 🎨 Customization

### Hub Styling

The hub uses Material for MkDocs theme. Customize in `mkdocs.yml`:

```yaml
theme:
  name: material
  palette:
    - scheme: default
      primary: blue
      accent: blue
  features:
    - navigation.instant
    - navigation.tabs
  logo: assets/logo.png
  favicon: assets/favicon.ico
```

### Site Categories

Define standard categories for your organization:

```yaml
# In the hub's mkdocs.yml
extra:
  categories:
    - name: "Platform"
      description: "Core platform services"
      icon: "material/layers"
    - name: "Applications"
      description: "User-facing applications"
      icon: "material/application"
    - name: "APIs"
      description: "API documentation"
      icon: "material/api"
```

## 🔍 Monitoring & Health Checks

### Site Health Monitoring

The hub automatically checks registered sites every 5 minutes:

- HTTP status code check
- Response time measurement
- Content validation (optional)
- SSL certificate validation

### Hub Health Endpoint

Monitor the hub itself:

```bash
# Check hub health
curl https://docs.itlusions.com/health

# Response
{
  "status": "healthy",
  "version": "1.0.0",
  "registered_sites": 12,
  "healthy_sites": 11,
  "last_check": "2025-10-08T10:30:00Z"
}
```

## 🐛 Troubleshooting

### Common Issues

**Site not appearing in hub:**
1. Check registration API response
2. Verify site URL is accessible
3. Ensure health check endpoint works
4. Check hub logs for errors

**Registration fails:**
1. Verify API token is valid
2. Check request body format
3. Ensure site URL returns 200
4. Verify hub API is accessible

**Health check fails:**
1. Confirm health endpoint exists
2. Check for SSL issues
3. Verify response format
4. Test manually with curl

### Debug Commands

```bash
# Test site registration
curl -X POST https://docs.itlusions.com/api/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Test","description":"Test site","url":"https://example.com"}' \
  -v

# Check site health
curl -I https://your-docs-site.com/health

# List all registered sites
curl https://docs.itlusions.com/api/sites | jq '.'

# Check specific site health
curl https://docs.itlusions.com/api/sites/my-site/health
```

## 📝 Next Steps

1. **Deploy the hub** to your production environment
2. **Integrate existing documentation** sites with the registry API
3. **Customize the theme** and branding for your organization
4. **Set up monitoring** for the hub and registered sites
5. **Train your team** on the registration process

## 🤝 Contributing

To contribute to the documentation hub:

1. Fork the [ITL.Docs.Hub repository](https://github.com/ITlusions/ITL.Docs.Hub)
2. Create a feature branch for your changes
3. Test your changes locally
4. Submit a pull request with clear description

---

!!! tip "Best Practices"
    - Always test registration in a staging environment first
    - Use semantic versioning for your documentation
    - Include meaningful descriptions and tags
    - Set up automated health monitoring
    - Keep your site's health check endpoint simple and fast

!!! info "Support"
    For help with integration, create an issue in the [ITL.Docs.Hub repository](https://github.com/ITlusions/ITL.Docs.Hub/issues) or check the [API documentation](api.md).