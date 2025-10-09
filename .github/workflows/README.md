# GitHub Actions Workflows

This directory contains the CI/CD workflows for the ITL Documentation Hub project. The workflows have been modularized for better maintainability and reusability.

## 🏗️ Workflow Architecture

```
┌─────────────────┐
│   ci-cd.yml     │  ← Main orchestrator workflow
│  (Entry Point)  │
└─────────┬───────┘
          │
          ├─── test.yml           (Testing & Validation)
          ├─── helm.yml           (Helm Chart Validation)  
          ├─── build.yml          (Docker Image Build)
          ├─── security.yml       (Security Scanning)
          ├─── helm-package.yml   (Helm Chart Packaging)
          ├─── argocd.yml         (ArgoCD Deployment)
          ├─── release.yml        (Production Release)
          └─── notify.yml         (Teams Notifications)
```

## 📋 Workflow Files

### 🎯 Main Orchestrator
- **`ci-cd.yml`** - Main CI/CD pipeline that coordinates all other workflows
  - Triggers: Push to main/develop/feature branches, PRs, releases, manual dispatch
  - Orchestrates the entire pipeline based on trigger type and inputs

### 🧪 Testing & Validation
- **`test.yml`** - Runs tests and validation
  - MkDocs build validation
  - API unit tests with Jest  
  - Link checking (optional)
  - Triggered by: pushes, PRs, workflow_call

- **`helm.yml`** - Helm chart validation
  - Chart linting with strict mode
  - Template validation (schema validation disabled for Traefik CRDs)
  - Kubernetes manifest validation with kubeval
  - Triggered by: chart changes, workflow_call

### 🏗️ Build & Package
- **`build.yml`** - Docker image building
  - Builds frontend (MkDocs + nginx) and API (Node.js) images
  - Multi-platform builds (linux/amd64, linux/arm64)
  - Pushes to GitHub Container Registry
  - Uploads documentation and Helm artifacts
  - Triggered by: main/develop pushes, releases, workflow_call

- **`helm-package.yml`** - Helm chart packaging and publishing
  - Packages chart with version from Git tag
  - Pushes to GitHub Container Registry (OCI)
  - Generates installation instructions
  - Triggered by: version tags, workflow_call

### 🔒 Security
- **`security.yml`** - Security vulnerability scanning
  - Trivy scanning for Docker images
  - Scans for CRITICAL and HIGH severity vulnerabilities
  - Uploads results to GitHub Security tab
  - Triggered by: successful build workflow, workflow_call

### 🚀 Deployment
- **`argocd.yml`** - ArgoCD GitOps deployment
  - Updates ApplicationSet with new image versions
  - Supports staging and production environments
  - Syncs applications via ArgoCD CLI (if configured)
  - Triggered by: main pushes, version tags, manual dispatch, workflow_call

- **`release.yml`** - Production release management
  - Creates production manifests
  - Packages release artifacts (docs site, Helm chart)
  - Uploads artifacts to GitHub releases
  - Triggered by: version tags, workflow_call

### 📢 Notifications
- **`notify.yml`** - Microsoft Teams notifications
  - Sends deployment status notifications
  - Supports both direct Teams webhooks and Power Automate
  - Includes deployment details and links
  - Triggered by: workflow completion, workflow_call

## 🔄 Workflow Triggers

### Automatic Triggers

| Event | Workflows Triggered |
|-------|-------------------|
| **Push to `feature/*`** | `ci-cd.yml` → `test.yml` + `helm.yml` |
| **Push to `develop`** | `ci-cd.yml` → `test.yml` + `helm.yml` + `build.yml` + `security.yml` |
| **Push to `main`** | `ci-cd.yml` → `test.yml` + `helm.yml` + `build.yml` + `security.yml` + `argocd.yml` (staging) |
| **Push tag `v*`** | `ci-cd.yml` → All workflows (production deployment) |
| **Pull Request** | `ci-cd.yml` → `test.yml` + `helm.yml` (validation only) |
| **Release Published** | `ci-cd.yml` → All workflows (production deployment) |

### Manual Triggers

- **`ci-cd.yml`** - Manual dispatch with options:
  - Environment selection (staging/production)
  - Force rebuild Docker images
  - Skip tests
  - Deploy to ArgoCD

## 🎛️ Workflow Inputs

### Manual Dispatch Options

```yaml
environment:        # staging | production
force_rebuild:      # true | false
skip_tests:         # true | false  
deploy_argocd:      # true | false
```

## 🔐 Required Secrets

### GitHub Container Registry
- `GITHUB_TOKEN` - Automatically provided by GitHub Actions

### Kubernetes/ArgoCD (Optional)
- `KUBE_CONFIG` - Base64 encoded kubeconfig for cluster access
- `ARGOCD_SERVER` - ArgoCD server URL
- `ARGOCD_TOKEN` - ArgoCD authentication token

### Notifications (Optional)
- `TEAMS_WEBHOOK` - Microsoft Teams webhook URL for notifications

## 🌊 Workflow Flow Examples

### Feature Development
```
Push to feature/my-feature
↓
ci-cd.yml
├── test.yml ✅
└── helm.yml ✅
```

### Main Branch Push
```
Push to main
↓
ci-cd.yml
├── test.yml ✅
├── helm.yml ✅  
├── build.yml ✅
├── security.yml ✅
└── argocd.yml ✅ (staging)
```

### Production Release
```
Push tag v1.0.0
↓
ci-cd.yml
├── test.yml ✅
├── helm.yml ✅
├── build.yml ✅
├── security.yml ✅
├── helm-package.yml ✅
├── argocd.yml ✅ (production)
├── release.yml ✅
└── notify.yml ✅
```

## 🔧 Customization

### Adding New Workflows
1. Create new workflow file in `.github/workflows/`
2. Add `workflow_call` trigger for reusability
3. Reference in `ci-cd.yml` using `uses: ./.github/workflows/your-workflow.yml`

### Modifying Triggers
- Edit trigger conditions in `ci-cd.yml`
- Individual workflows can still be triggered independently
- Use `workflow_call` inputs for parameterization

### Environment Configuration
- Staging: Automatic on main branch pushes
- Production: Manual dispatch or version tags
- Environment-specific settings in ArgoCD ApplicationSet

## 📊 Monitoring

### Workflow Status
- All workflows report status to GitHub Actions UI
- Failed workflows send notifications via Teams (if configured)
- Security scan results appear in GitHub Security tab

### Artifacts
- Docker images: `ghcr.io/itlusions/docs-hub-{frontend,api}`
- Helm charts: `oci://ghcr.io/itlusions/helm/docs-hub`
- Release artifacts: Attached to GitHub releases

## 🛠️ Troubleshooting

### Common Issues

#### Workflow Not Triggering
- Check path filters in workflow files
- Verify branch names and patterns
- Review workflow permissions

#### Build Failures
- Check Docker build context and Dockerfile paths
- Verify Node.js and Python dependency installations
- Review test failures in individual workflow logs

#### Deployment Issues
- Verify ArgoCD connectivity and credentials
- Check Kubernetes cluster access
- Review ApplicationSet and Application status in ArgoCD UI

#### Security Scan Failures
- Images may not be immediately available after push
- Check GitHub Container Registry permissions
- Verify Trivy scanner configuration

### Getting Help
- Check individual workflow logs in GitHub Actions
- Review the main `ci-cd.yml` orchestrator for flow logic
- Verify required secrets are configured
- Test individual workflows using manual dispatch

---

**💡 Tip**: Use the manual dispatch feature in `ci-cd.yml` to test specific scenarios and troubleshoot issues in your development workflow.