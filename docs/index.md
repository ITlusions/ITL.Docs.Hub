---
title: ITL Documentation Hub
description: Central documentation hub for ITlusions technical platforms - discover and explore comprehensive guides, API references, and technical documentation across all services
---

# ITL Documentation Hub

Welcome to the central documentation hub for all ITlusions technical platforms and services. This hub automatically discovers and aggregates documentation from our distributed MkDocs sites.

## � Registered Documentation Sites

<div id="documentation-sites">
  <p><em>Loading documentation registry...</em></p>
</div>

## 🚀 Quick Start

### For Documentation Authors
1. **Deploy your MkDocs site** with the ITL Hub integration
2. **Register your documentation** using our API endpoint
3. **Your site will appear** automatically in the hub

### For Readers
1. **Browse available documentation** in the registry above
2. **Click any documentation site** to access full content
3. **Use the search** to find specific topics across all sites

## 🔗 Registry API

Other MkDocs sites can register themselves with this hub using our REST API:

```bash
# Register a new documentation site
curl -X POST https://docs.itlusions.com/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Documentation",
    "description": "Description of the documentation",
    "url": "https://docs.itlusions.com/my-docs/",
    "icon": "material/book",
    "category": "Platform",
    "tags": ["api", "microservices"],
    "version": "1.0.0",
    "health_check": "https://docs.itlusions.com/my-docs/health"
  }'
```

**API Endpoints:**
- `GET /api/sites` - List all registered documentation sites
- `POST /api/register` - Register a new documentation site
- `PUT /api/sites/{id}` - Update an existing registration
- `DELETE /api/sites/{id}` - Remove a documentation site

## 🏗️ Integration Guide

To integrate your MkDocs site with this hub, add the following to your deployment pipeline:

### GitHub Actions Integration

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
        "icon": "${{ env.SITE_ICON }}",
        "category": "${{ env.SITE_CATEGORY }}",
        "version": "${{ github.ref_name }}",
        "repository": "${{ github.repository }}",
        "commit": "${{ github.sha }}"
      }'
```

### Health Checks

The hub automatically monitors registered sites for availability. Ensure your site provides a health check endpoint:

```yaml
# In your mkdocs.yml
nav:
  - Health: health.md
```

```markdown
<!-- health.md -->
# Health Check
Status: ✅ Online
Last Updated: {{ timestamp }}
```

## 🎯 Categories

Documentation sites are automatically organized by category:

- **Platform** - Core platform services and infrastructure
- **Applications** - End-user applications and services  
- **Tools** - Development and operational tools
- **APIs** - API documentation and developer guides
- **Operations** - Operational procedures and runbooks

## 📊 Statistics

<div id="hub-statistics">
  <div class="grid">
    <div>
      <h4>📚 Total Sites</h4>
      <span id="total-sites">Loading...</span>
    </div>
    <div>
      <h4>✅ Healthy Sites</h4>
      <span id="healthy-sites">Loading...</span>
    </div>
    <div>
      <h4>📈 Total Pages</h4>
      <span id="total-pages">Loading...</span>
    </div>
    <div>
      <h4>� Last Updated</h4>
      <span id="last-updated">Loading...</span>
    </div>
  </div>
</div>

---

!!! info "About This Hub"
    This documentation hub is built with MkDocs Material and provides a centralized entry point for all ITL documentation. Sites can self-register and are automatically monitored for availability.

!!! tip "Contributing"
    To add your documentation to this hub, follow the [API documentation](api.md) or check out our [getting started guide](getting-started.md).

<script>
// Mock data for development when API is not available
const mockSites = [
  {
    id: 1,
    name: "Identity Platform",
    description: "Authentication, authorization, and user management documentation",
    url: "https://docs.itlusions.com/identity/",
    icon: "material/account-circle",
    category: "Platform",
    tags: ["authentication", "keycloak", "oauth"],
    healthy: true,
    page_count: 25
  },
  {
    id: 2,
    name: "Kubernetes Platform",
    description: "Container orchestration and cluster management guides",
    url: "https://docs.itlusions.com/k8s/",
    icon: "material/kubernetes",
    category: "Platform",
    tags: ["kubernetes", "containers", "infrastructure"],
    healthy: true,
    page_count: 42
  },
  {
    id: 3,
    name: "Monitoring & Observability",
    description: "Prometheus, Grafana, and monitoring stack documentation",
    url: "https://docs.itlusions.com/monitoring/",
    icon: "material/chart-line",
    category: "Operations",
    tags: ["monitoring", "prometheus", "grafana"],
    healthy: true,
    page_count: 18
  }
];

// Load documentation sites from API with fallback to mock data
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
  ? 'http://localhost:3000/api' 
  : '/api';

fetch(`${API_BASE_URL}/sites`)
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then(sites => {
    displaySites(sites);
  })
  .catch(error => {
    console.warn('API not available, using mock data:', error.message);
    displaySites(mockSites);
  });

function displaySites(sites) {
  const container = document.getElementById('documentation-sites');
  
  if (sites.length === 0) {
    container.innerHTML = '<p><em>No documentation sites registered yet.</em></p>';
    return;
  }
  
  // Group sites by category
  const categories = {};
  sites.forEach(site => {
    const category = site.category || 'Other';
    if (!categories[category]) {
      categories[category] = [];
    }
    categories[category].push(site);
  });
  
  // Generate HTML using proper HTML structure
  let html = '<div class="documentation-grid">';
  
  Object.keys(categories).sort().forEach(category => {
    html += `<div class="category-section">`;
    html += `<h3 class="category-title">${category}</h3>`;
    html += `<div class="sites-grid">`;
    
    categories[category].forEach(site => {
      const status = site.healthy ? '✅' : '❌';
      const statusClass = site.healthy ? 'status-healthy' : 'status-unhealthy';
      const tags = site.tags ? site.tags.map(tag => `<span class="tag">${tag}</span>`).join('') : '';
      
      html += `
        <div class="site-card">
          <div class="site-header">
            <div class="site-icon">📚</div>
            <div class="site-title-section">
              <h4 class="site-title">${site.name}</h4>
              <span class="site-status ${statusClass}">${status}</span>
            </div>
          </div>
          <div class="site-description">${site.description}</div>
          ${tags ? `<div class="site-tags">${tags}</div>` : ''}
          <div class="site-footer">
            <a href="${site.url}" target="_blank" class="site-link">
              Open Documentation →
            </a>
          </div>
        </div>
      `;
    });
    
    html += `</div></div>`;
  });
  
  html += '</div>';
  container.innerHTML = html;
  
  // Update statistics
  document.getElementById('total-sites').textContent = sites.length;
  document.getElementById('healthy-sites').textContent = sites.filter(s => s.healthy).length;
  document.getElementById('total-pages').textContent = sites.reduce((sum, s) => sum + (s.page_count || 0), 0);
  document.getElementById('last-updated').textContent = new Date().toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}
</script>

<style>
.documentation-grid {
  margin: 2rem 0;
}

.category-section {
  margin-bottom: 3rem;
}

.category-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--md-primary-fg-color);
  color: var(--md-primary-fg-color);
}

.sites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.site-card {
  background: var(--md-default-bg-color);
  border: 1px solid var(--md-default-fg-color--lightest);
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.site-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  border-color: var(--md-primary-fg-color);
}

.site-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.site-icon {
  font-size: 2rem;
  margin-right: 1rem;
}

.site-title-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.site-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: var(--md-default-fg-color);
}

.site-status {
  font-size: 1.2rem;
  margin-left: 1rem;
}

.status-healthy {
  color: #4caf50;
}

.status-unhealthy {
  color: #f44336;
}

.site-description {
  color: var(--md-default-fg-color--light);
  margin-bottom: 1rem;
  line-height: 1.5;
}

.site-tags {
  margin-bottom: 1rem;
}

.tag {
  background: var(--md-primary-fg-color--lightest);
  color: var(--md-primary-fg-color);
  padding: 0.25rem 0.75rem;
  border-radius: 16px;
  font-size: 0.8rem;
  margin-right: 0.5rem;
  display: inline-block;
  margin-bottom: 0.25rem;
}

.site-footer {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--md-default-fg-color--lightest);
}

.site-link {
  display: inline-flex;
  align-items: center;
  color: var(--md-primary-fg-color);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;
}

.site-link:hover {
  color: var(--md-accent-fg-color);
  text-decoration: none;
}

/* Statistics grid styling */
#hub-statistics .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 2rem 0;
}

#hub-statistics .grid > div {
  background: var(--md-default-bg-color);
  border: 1px solid var(--md-default-fg-color--lightest);
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
}

#hub-statistics h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--md-default-fg-color--light);
}

#hub-statistics span {
  font-size: 2rem;
  font-weight: 700;
  color: var(--md-primary-fg-color);
}

/* Responsive design */
@media (max-width: 768px) {
  .sites-grid {
    grid-template-columns: 1fr;
  }
  
  .site-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .site-title-section {
    width: 100%;
    margin-top: 0.5rem;
  }
  
  .site-icon {
    margin-right: 0;
    margin-bottom: 0.5rem;
  }
}
</style>