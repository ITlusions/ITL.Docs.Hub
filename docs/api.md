# Documentation Hub API

The ITL Documentation Hub provides a REST API for registering and managing documentation sites. This allows MkDocs sites to self-register and appear automatically in the central hub.

## 🔗 Base URL

```
https://docs.itlusions.com/api
```

## 🔐 Authentication

API requests require a bearer token for registration and modification operations. Public read operations do not require authentication.

```bash
Authorization: Bearer YOUR_API_TOKEN
```

## 📋 API Endpoints

### GET /sites

Retrieve all registered documentation sites.

**Response:**
```json
{
  "sites": [
    {
      "id": "identity-platform",
      "name": "Identity Platform",
      "description": "Identity and access management platform architecture and guides",
      "url": "https://docs.itlusions.com/identity/",
      "icon": "material/account-key",
      "category": "Platform",
      "tags": ["identity", "auth", "oidc", "saml"],
      "version": "v1.2.3",
      "repository": "ITlusions/ITL.identity.platform",
      "commit": "abc123",
      "healthy": true,
      "last_check": "2025-10-08T10:30:00Z",
      "page_count": 42,
      "created_at": "2025-10-01T09:00:00Z",
      "updated_at": "2025-10-08T10:30:00Z"
    }
  ],
  "total": 1,
  "categories": ["Platform", "Applications", "Tools", "APIs", "Operations"]
}
```

### POST /register

Register a new documentation site with the hub.

**Request Body:**
```json
{
  "name": "My Documentation",
  "description": "Description of the documentation site",
  "url": "https://docs.itlusions.com/my-docs/",
  "icon": "material/book",
  "category": "Platform",
  "tags": ["api", "microservices"],
  "version": "1.0.0",
  "repository": "ITlusions/my-repo",
  "commit": "def456",
  "health_check": "https://docs.itlusions.com/my-docs/health"
}
```

**Required Fields:**
- `name` - Display name for the documentation site
- `description` - Brief description of the content
- `url` - Public URL where the documentation is accessible

**Optional Fields:**
- `icon` - Material Design icon name (default: "material/book")
- `category` - Category for grouping (default: "Other")
- `tags` - Array of tags for classification
- `version` - Current version of the documentation
- `repository` - GitHub repository in format "owner/repo"
- `commit` - Git commit hash for this deployment
- `health_check` - URL for health check endpoint

**Response:**
```json
{
  "id": "my-documentation",
  "message": "Documentation site registered successfully",
  "url": "https://docs.itlusions.com/api/sites/my-documentation"
}
```

### PUT /sites/{id}

Update an existing documentation site registration.

**Request Body:** Same as POST /register

**Response:**
```json
{
  "message": "Documentation site updated successfully"
}
```

### DELETE /sites/{id}

Remove a documentation site from the registry.

**Response:**
```json
{
  "message": "Documentation site removed successfully"
}
```

### GET /sites/{id}/health

Check the health status of a specific documentation site.

**Response:**
```json
{
  "id": "identity-platform",
  "healthy": true,
  "response_time": 120,
  "status_code": 200,
  "last_check": "2025-10-08T10:30:00Z",
  "error": null
}
```

## 🚀 Integration Examples

### GitHub Actions Workflow

Add this step to your deployment workflow to register with the hub:

```yaml
- name: Register with Documentation Hub
  env:
    DOCS_HUB_TOKEN: ${{ secrets.DOCS_HUB_TOKEN }}
    SITE_NAME: "My Documentation"
    SITE_DESCRIPTION: "Comprehensive documentation for my platform"
    DEPLOYMENT_URL: "https://docs.itlusions.com/my-docs/"
    SITE_ICON: "material/book"
    SITE_CATEGORY: "Platform"
  run: |
    curl -X POST https://docs.itlusions.com/api/register \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $DOCS_HUB_TOKEN" \
      -d '{
        "name": "'$SITE_NAME'",
        "description": "'$SITE_DESCRIPTION'",
        "url": "'$DEPLOYMENT_URL'",
        "icon": "'$SITE_ICON'",
        "category": "'$SITE_CATEGORY'",
        "tags": ["platform", "api"],
        "version": "'$GITHUB_REF_NAME'",
        "repository": "'$GITHUB_REPOSITORY'",
        "commit": "'$GITHUB_SHA'",
        "health_check": "'$DEPLOYMENT_URL'health"
      }' \
      -f
```

### Using cURL

```bash
# Register a new site
curl -X POST https://docs.itlusions.com/api/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Kubernetes Platform",
    "description": "Kubernetes cluster management and operations",
    "url": "https://docs.itlusions.com/k8s/",
    "icon": "material/kubernetes",
    "category": "Platform",
    "tags": ["kubernetes", "containers", "orchestration"],
    "version": "v2.1.0"
  }'

# Update an existing site
curl -X PUT https://docs.itlusions.com/api/sites/kubernetes-platform \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Kubernetes Platform",
    "description": "Updated description",
    "version": "v2.1.1"
  }'

# Get all sites
curl https://docs.itlusions.com/api/sites

# Remove a site
curl -X DELETE https://docs.itlusions.com/api/sites/kubernetes-platform \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Python Integration

```python
import requests
import os

class DocsHubClient:
    def __init__(self, base_url="https://docs.itlusions.com/api", token=None):
        self.base_url = base_url
        self.token = token or os.getenv('DOCS_HUB_TOKEN')
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.token}' if self.token else None
        }
    
    def register_site(self, name, description, url, **kwargs):
        """Register a new documentation site"""
        data = {
            'name': name,
            'description': description,
            'url': url,
            **kwargs
        }
        
        response = requests.post(
            f'{self.base_url}/register',
            json=data,
            headers=self.headers
        )
        response.raise_for_status()
        return response.json()
    
    def get_sites(self):
        """Get all registered sites"""
        response = requests.get(f'{self.base_url}/sites')
        response.raise_for_status()
        return response.json()
    
    def update_site(self, site_id, **kwargs):
        """Update an existing site"""
        response = requests.put(
            f'{self.base_url}/sites/{site_id}',
            json=kwargs,
            headers=self.headers
        )
        response.raise_for_status()
        return response.json()

# Usage example
client = DocsHubClient()

# Register a site
result = client.register_site(
    name="My API Documentation",
    description="REST API documentation and guides",
    url="https://docs.itlusions.com/api/",
    icon="material/api",
    category="APIs",
    tags=["rest", "api", "documentation"],
    version="v1.0.0"
)

print(f"Registered site with ID: {result['id']}")
```

## 🏥 Health Checks

The hub automatically monitors registered sites for availability. To ensure your site is properly monitored:

1. **Provide a health check URL** when registering
2. **Ensure the endpoint returns 200 OK** for healthy status
3. **Include basic site information** in the health response (optional)

Example health check endpoint:

```markdown
<!-- health.md -->
# Health Check

✅ **Status**: Online  
🕒 **Last Updated**: 2025-10-08 10:30:00 UTC  
📄 **Total Pages**: 42  
🔢 **Version**: v1.2.3  
```

The hub checks each site every 5 minutes and updates the health status accordingly.

## 📊 Categories & Tags

### Standard Categories
- **Platform** - Core platform services and infrastructure
- **Applications** - End-user applications and services
- **Tools** - Development and operational tools
- **APIs** - API documentation and developer guides
- **Operations** - Operational procedures and runbooks

### Recommended Tags
Use descriptive tags to help users find relevant documentation:

- **Technology**: `kubernetes`, `docker`, `nginx`, `postgres`
- **Purpose**: `api`, `guide`, `tutorial`, `reference`
- **Domain**: `security`, `monitoring`, `networking`, `storage`
- **Audience**: `developer`, `operator`, `admin`, `user`

## 🔒 Security

### API Token Management
- Tokens are scoped to specific operations (read-only vs. write)
- Tokens can be configured with expiration times
- Each registration includes the source repository for audit trails

### Rate Limiting
- Public read operations: 1000 requests/hour per IP
- Authenticated operations: 100 requests/hour per token
- Health check operations: No rate limit

### Data Validation
- All URLs are validated for accessibility
- Site names and descriptions are sanitized
- Repository references are validated against GitHub

## 🐛 Error Handling

The API returns standard HTTP status codes and JSON error responses:

```json
{
  "error": "Invalid request",
  "message": "Site URL is not accessible",
  "code": "SITE_UNREACHABLE",
  "details": {
    "url": "https://docs.itlusions.com/invalid/",
    "status_code": 404
  }
}
```

**Common Error Codes:**
- `INVALID_REQUEST` - Malformed request body
- `UNAUTHORIZED` - Invalid or missing API token
- `SITE_EXISTS` - Site already registered with this name/URL
- `SITE_UNREACHABLE` - Site URL returns non-200 status
- `RATE_LIMITED` - Too many requests

---

!!! info "API Support"
    For API support or feature requests, create an issue in the [ITL.Docs.Hub repository](https://github.com/ITlusions/ITL.Docs.Hub/issues).

!!! tip "Testing"
    Use the [getting started guide](getting-started.md) to test the API integration with a sample documentation site.