# ITL Documentation Hub

A central landing page for all ITlusions documentation sites. This hub automatically discovers and aggregates documentation from distributed MkDocs sites via a simple REST API.

## 🎯 Purpose

The ITL Documentation Hub serves as:

- **Central Landing Page** - Single entry point for all ITL documentation
- **Service Discovery** - Automatic registration and discovery of documentation sites
- **Health Monitoring** - Continuous monitoring of registered documentation sites
- **Unified Search** - Cross-documentation search and navigation

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   MkDocs Site   │    │   MkDocs Site   │    │   MkDocs Site   │
│   (Identity)    │    │  (Kubernetes)   │    │  (Monitoring)   │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          │ Registration API     │ Registration API     │ Registration API
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼───────────┐
                    │  Documentation Hub      │
                    │  - Landing Page        │
                    │  - Registry API        │
                    │  - Health Monitoring   │
                    └─────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Python 3.11 or higher
- Docker (optional)
- Git

### Local Development

1. **Clone and setup**:
   ```bash
   git clone https://github.com/ITlusions/ITL.Docs.Hub.git
   cd ITL.Docs.Hub
   python -m pip install -r requirements.txt
   ```

2. **Start development server**:
   ```bash
   mkdocs serve
   ```

3. **Open browser** to http://127.0.0.1:8000

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t itl-docs-hub .
docker run -p 80:80 itl-docs-hub
```

## 📋 Features

### For Documentation Authors
- **Simple Registration** - One API call to register your documentation
- **Automatic Discovery** - Sites appear automatically in the hub
- **Health Monitoring** - Continuous monitoring of site availability
- **Version Tracking** - Track documentation versions and deployments

### For Documentation Readers
- **Unified Discovery** - Find all ITL documentation in one place
- **Live Status** - Real-time health status of all documentation sites
- **Smart Filtering** - Filter by category, tags, or search terms
- **Direct Access** - Quick links to full documentation sites

## 🔗 API Integration

Register your MkDocs site with the hub:

```bash
curl -X POST https://docs.itlusions.com/api/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "My Documentation",
    "description": "Description of my documentation",
    "url": "https://docs.itlusions.com/my-docs/",
    "icon": "material/book",
    "category": "Platform",
    "tags": ["platform", "guide"],
    "version": "v1.0.0"
  }'
```

### GitHub Actions Integration

Add to your deployment workflow:

```yaml
- name: Register with Documentation Hub
  run: |
    curl -X POST https://docs.itlusions.com/api/register \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer ${{ secrets.DOCS_HUB_TOKEN }}" \
      -d '{
        "name": "${{ env.SITE_NAME }}",
        "description": "${{ env.SITE_DESCRIPTION }}",
        "url": "${{ env.DEPLOYMENT_URL }}",
        "version": "${{ github.ref_name }}",
        "repository": "${{ github.repository }}",
        "commit": "${{ github.sha }}"
      }'
```

## 📚 Documentation Structure

```
docs/
├── index.md              # Main landing page with dynamic site registry
├── registry.md           # Interactive documentation registry
├── getting-started.md    # Setup and integration guide
└── api.md               # Complete API documentation
```

## 🔧 Configuration

### Environment Variables

- `DOCS_HUB_API_URL` - Base URL for the registry API (default: `/api`)
- `DOCS_HUB_TOKEN` - API token for registration operations
- `HEALTH_CHECK_INTERVAL` - Health check interval in minutes (default: 5)

### MkDocs Configuration

Key settings in `mkdocs.yml`:

```yaml
site_name: ITL Documentation Hub
site_url: https://docs.itlusions.com/

theme:
  name: material
  features:
    - navigation.instant
    - navigation.tabs
    - search.highlight

plugins:
  - search
  - mermaid2

extra:
  social:
    - icon: fontawesome/brands/github
      link: https://github.com/ITlusions
```

## 🚢 Deployment

### Kubernetes Deployment

Use the included Helm chart:

```bash
helm install docs-hub ./charts/docs-hub \
  --set image.repository=ghcr.io/itlusions/docs-hub \
  --set image.tag=latest \
  --set ingress.enabled=true \
  --set ingress.hosts[0].host=docs.itlusions.com
```

### Docker Deployment

```bash
# Production deployment
docker run -d \
  --name docs-hub \
  -p 80:80 \
  -e DOCS_HUB_API_URL=/api \
  ghcr.io/itlusions/docs-hub:latest
```

## 🔍 API Endpoints

- `GET /api/sites` - List all registered documentation sites
- `POST /api/register` - Register a new documentation site
- `PUT /api/sites/{id}` - Update an existing site
- `DELETE /api/sites/{id}` - Remove a site from registry
- `GET /api/sites/{id}/health` - Check site health status

See [API Documentation](docs/api.md) for complete details.

## 📊 Monitoring

The hub includes built-in monitoring:

- **Site Health Checks** - Every 5 minutes
- **Response Time Tracking** - Performance monitoring
- **Availability Statistics** - Uptime tracking
- **Registry Health** - Hub service monitoring

Access monitoring at: `https://docs.itlusions.com/health`

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** locally with `mkdocs serve`
5. **Submit** a pull request

### Development Setup

```bash
# Clone and setup
git clone https://github.com/ITlusions/ITL.Docs.Hub.git
cd ITL.Docs.Hub

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start development server
mkdocs serve --dev-addr=0.0.0.0:8000
```

## 📝 Integration Examples

### For Existing Documentation Sites

1. **Add health check endpoint** to your MkDocs site
2. **Include registration** in your CI/CD pipeline  
3. **Deploy your site** as usual
4. **Verify registration** in the hub registry

### Sample Health Check

```markdown
<!-- docs/health.md -->
# Health Check

✅ **Status**: Online  
📄 **Pages**: {{ total_pages }}  
🔢 **Version**: {{ site_version }}  
🕒 **Last Updated**: {{ build_date }}
```

## 🎯 Roadmap

- [ ] **API Backend Implementation** - REST API for site registration
- [ ] **Search Integration** - Cross-site search functionality
- [ ] **Analytics Dashboard** - Usage and performance metrics
- [ ] **Notification System** - Health alerts and status updates
- [ ] **Theme Customization** - Organization-specific branding
- [ ] **Content Aggregation** - Cross-site content indexing

---

For more information, see:
- [Getting Started Guide](docs/getting-started.md)
- [API Documentation](docs/api.md)
- [Live Documentation Hub](https://docs.itlusions.com)

**Made with ❤️ by ITlusions**
docs/
├── index.md                    # Homepage
├── managed-identities-pim-architecture.md  # TOGAF Architecture
├── architecture/
│   └── overview.md            # Architecture overview
├── implementation/
│   ├── getting-started.md     # Implementation guide
│   └── components.md          # Component details
├── operations/
│   ├── deployment.md          # Deployment guide
│   └── monitoring.md          # Monitoring setup
└── security/
    ├── security-model.md      # Security architecture
    └── compliance.md          # Compliance framework
```

## Building and Deployment

### Local Development

```bash
# Start development server with live reload
mkdocs serve

# Build static site
mkdocs build
```

### PowerShell Build Script (Windows)

Use the provided PowerShell script for common tasks:

```powershell
# Show available commands
.\build.ps1 help

# Install dependencies
.\build.ps1 install

# Build and serve locally
.\build.ps1 serve

# Build documentation
.\build.ps1 build

# Test documentation
.\build.ps1 test

# Generate Kubernetes manifests (without validation)
.\build.ps1 helm-template

# Lint Helm chart
.\build.ps1 helm-lint

# Run all CI tests locally
.\build.ps1 ci-test
```

### Makefile (Linux/macOS)

```bash
# Show available targets
make help

# Install dependencies
make install

# Build and test
make all

# Generate manifests without validation
make helm-template

# Validate Kubernetes manifests
make helm-validate
```

### Production Build

```bash
# Build for production
mkdocs build --clean

# Deploy to GitHub Pages (if configured)
mkdocs gh-deploy
```

### CI/CD Pipeline

The GitHub Actions pipeline includes:

- **Validation**: Documentation build, Helm chart linting with `--validate=false` for Traefik CRDs
- **Security**: Docker image vulnerability scanning with Trivy (runs after successful image push)
- **Deployment**: Automated deployment to staging/production environments
- **Kubernetes**: Manifest generation with validation disabled for custom CRDs

**Note**: Kubernetes manifest validation is disabled (`--validate=false`) to avoid false positives with Traefik IngressRoute and Middleware CRDs which don't have public schemas available.

#### Security Scanning

The pipeline includes Trivy vulnerability scanning that:
- Only runs on successful image push (not on PRs)
- Requires proper GitHub Container Registry authentication
- Scans for CRITICAL and HIGH severity vulnerabilities only
- Uploads results to GitHub Security tab

## Troubleshooting

### Common Issues

#### "Unable to find specified image" Error
If you see Trivy failing with "unable to find the specified image", this usually means:
1. The image hasn't been pushed to the registry yet
2. The security scan job ran before the build job completed
3. Authentication to GitHub Container Registry failed

**Solution**: The pipeline has been updated to run security scanning in a separate job after the build completes.

#### "MANIFEST_UNKNOWN: manifest unknown" Error
This indicates the Docker image wasn't successfully pushed to the registry:
1. Check if the build job completed successfully
2. Verify GitHub Actions has `packages: write` permission
3. Ensure `GITHUB_TOKEN` has the necessary scopes

#### Kubernetes Validation Warnings
Warnings like "Failed initializing schema for IngressRoute" are expected and can be ignored:
- These occur because Traefik CRD schemas aren't available in public schema repositories
- The pipeline uses `--validate=false` to bypass these false positives
- Your manifests are still valid and will deploy correctly

### Local Development Issues

#### MkDocs Not Found
```bash
pip install -r requirements.txt
# or
.\build.ps1 install
```

#### Docker Build Fails
```bash
# Check Docker is running
docker version

# Clear Docker cache
docker system prune -a

# Rebuild from scratch
.\build.ps1 docker-build
```

## Configuration

The documentation is configured via `mkdocs.yml`:

- **Theme**: Material for MkDocs with dark/light mode support
- **Plugins**: Search, Mermaid diagrams
- **Extensions**: Code highlighting, admonitions, tabs, etc.
- **Navigation**: Organized by functional areas

### Dependencies

The project uses the latest stable versions:

- **MkDocs**: 1.6+ (documentation generator)
- **Material for MkDocs**: 9.5+ (theme with advanced features)
- **Mermaid Plugin**: 1.1+ (diagram support)
- **PyMdown Extensions**: 10.8+ (enhanced Markdown features)

All dependencies are automatically updated to their latest compatible versions.

## Branching Strategy and Workflow

This project follows a GitFlow-inspired branching strategy similar to the Keycloak theme workflow:

### Branch Structure

- **`main`**: Production-ready code. Triggers production deployment and creates releases.
- **`develop`**: Integration branch for features. Triggers staging deployment.
- **`feature/*`**: Feature development branches. Triggers validation workflows only.

### Workflow

1. **Feature Development**:
   ```bash
   # Create feature branch from develop
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   
   # Make your changes and push
   git add .
   git commit -m "feat: add your feature"
   git push origin feature/your-feature-name
   ```

2. **Feature Integration**:
   - Create PR from `feature/your-feature-name` to `develop`
   - Feature validation workflow runs automatically
   - After review and approval, merge to `develop`
   - No deployment (develop is for integration only)

3. **Release Preparation**:
   - Create PR from `develop` to `main`
   - After review and approval, merge to `main`
   - No deployment (main is for release preparation only)

4. **Production Deployment**:
   ```bash
   # Create version tag from main to trigger pipeline
   git checkout main
   git pull origin main
   git tag -a v1.0.0 -m "Release version 1.0.0"
   git push origin v1.0.0
   ```
   
   Then **manually create the GitHub release**:
   1. Go to [GitHub Releases](https://github.com/ITlusions/ITL.identity.platform/releases)
   2. Click "Create a new release"
   3. Select tag: `v1.0.0`
   4. Add title: "Identity Platform Documentation v1.0.0"
   5. Write release notes
   6. Mark as pre-release if it's alpha/beta/rc/dev
   7. Publish release
   
   The pipeline will automatically upload artifacts to your release.

### CI/CD Behavior

| Branch/Tag Type | Build | Test | Deploy | Artifacts | Manual Release Required |
|-----------------|-------|------|--------|-----------|------------------------|
| `feature/*` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `develop` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `main` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `v*` tags | ✅ | ✅ | ✅ | ✅ | ✅ |
| PRs | ✅ | ✅ | ❌ | ❌ | ❌ |

**Note**: Version tags (`v*`) trigger deployment and artifact upload to **manually created** GitHub releases.

### Artifacts and Releases

- **Feature branches**: Validation only, no artifacts created
- **Develop branch**: Validation only, no artifacts created  
- **Main branch**: Validation only, no artifacts created
- **Version tags**: Artifacts uploaded to manually created releases:
  - Docker images with semantic version tags
  - Documentation site archive (`identity-docs-site-v*.tar.gz`)
  - Helm chart package (`identity-docs-v*.tgz`)
  - Production deployment to Kubernetes cluster

**Workflow**: Create tag → Create release manually → Pipeline uploads artifacts automatically

## Contributing

### Adding New Content

1. Create new Markdown files in the appropriate `docs/` subdirectory
2. Update navigation in `mkdocs.yml` if needed
3. Use relative links for internal references
4. Follow the existing style and structure

### Markdown Guidelines

- Use heading levels consistently (# for page title, ## for main sections)
- Include code examples with proper syntax highlighting
- Use admonitions for important notes, warnings, and tips
- Add diagrams using Mermaid when helpful

### Example Admonitions

```markdown
!!! note "Information"
    This is an informational note.

!!! warning "Important"
    This is a warning.

!!! tip "Pro Tip"
    This is a helpful tip.
```

### Mermaid Diagrams

```markdown
```mermaid
graph LR
    A[Start] --> B[Process]
    B --> C[End]
```
```

## Features

- 📖 **Rich Documentation**: Comprehensive architecture and implementation guides
- 🎨 **Material Design**: Modern, responsive theme with dark/light mode
- 🔍 **Full-text Search**: Built-in search functionality
- 📊 **Mermaid Diagrams**: Interactive architecture diagrams
- 📱 **Mobile Friendly**: Responsive design for all devices
- 🔗 **Cross-references**: Easy navigation between sections
- 💻 **Code Highlighting**: Syntax highlighting for multiple languages

## License

This documentation is part of the ITL Identity Platform project.

---

For questions or contributions, please refer to the main project repository.