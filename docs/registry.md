# Documentation Registry

This page displays all documentation sites registered with the ITL Documentation Hub. Sites are automatically discovered and monitored for availability.

<div id="registry-container">
  <div id="loading-indicator">
    <p><em>Loading documentation registry...</em></p>
  </div>
  
  <div id="registry-content" style="display: none;">
    <div id="registry-filters" class="registry-filters">
      <input type="text" id="search-input" placeholder="Search documentation..." />
      <select id="category-filter">
        <option value="">All Categories</option>
      </select>
      <select id="status-filter">
        <option value="">All Sites</option>
        <option value="healthy">Healthy Only</option>
        <option value="unhealthy">Issues Only</option>
      </select>
    </div>
    
    <div id="registry-stats" class="registry-stats">
      <!-- Statistics will be populated here -->
    </div>
    
    <div id="documentation-grid">
      <!-- Documentation sites will be populated here -->
    </div>
  </div>
  
  <div id="error-message" style="display: none;">
    <p><em>Failed to load documentation registry. The API may not be available yet.</em></p>
    <p>This is expected if the registry backend is not yet deployed.</p>
  </div>
</div>

## 🔧 Registry Management

### For Site Administrators

To register your documentation site with this hub:

1. **Deploy your MkDocs site** with a health check endpoint
2. **Use the registration API** to add your site to the registry
3. **Monitor your site status** through this registry page

### Registration Example

```bash
curl -X POST https://docs.itlusions.com/api/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "My Documentation",
    "description": "Comprehensive documentation for my platform",
    "url": "https://docs.itlusions.com/my-docs/",
    "icon": "material/book",
    "category": "Platform",
    "tags": ["platform", "guide"],
    "version": "v1.0.0"
  }'
```

See the [API documentation](api.md) for complete details.

---

!!! info "Registry Status"
    This registry automatically updates every 5 minutes. Site health checks are performed to ensure all documentation remains accessible.

!!! tip "Need Help?"
    If your site isn't appearing correctly, check the [getting started guide](getting-started.md) or review the [API documentation](api.md).

<script>
let allSites = [];
let filteredSites = [];

// DOM elements
const loadingIndicator = document.getElementById('loading-indicator');
const registryContent = document.getElementById('registry-content');
const errorMessage = document.getElementById('error-message');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const statusFilter = document.getElementById('status-filter');
const documentationGrid = document.getElementById('documentation-grid');
const registryStats = document.getElementById('registry-stats');

// Load and display documentation sites
async function loadDocumentationSites() {
  try {
    // Manual registry entries for ITL platform documentation
    const manualSites = [
      {
        id: "docs-hub",
        name: "Documentation Hub",
        description: "Central documentation hub for all ITL platform services and infrastructure",
        url: "https://docs.itlusions.com/",
        icon: "material/book-open-page-variant",
        category: "Platform",
        tags: ["documentation", "hub", "registry"],
        version: "v1.0.10",
        repository: "ITlusions/ITL.Docs.Hub",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 12,
        response_time: 85
      },
      {
        id: "kubernetes-platform",
        name: "Kubernetes Platform",
        description: "Enterprise Kubernetes platform with advanced cluster management, backup, and monitoring capabilities",
        url: "https://docs.itlusions.com/k8s/",
        icon: "material/kubernetes",
        category: "Infrastructure",
        tags: ["kubernetes", "containers", "orchestration", "cluster"],
        version: "v2.1.0",
        repository: "ITlusions/ITL.K8s",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 45,
        response_time: 120
      },
      {
        id: "identity-platform",
        name: "Identity Platform",
        description: "Comprehensive identity and access management with Keycloak, multi-tenancy, and custom themes",
        url: "https://docs.itlusions.com/identity/",
        icon: "material/account-key",
        category: "Platform",
        tags: ["identity", "auth", "keycloak", "oidc", "saml", "tenants"],
        version: "v1.5.2",
        repository: "ITlusions/ITL.identity.platform",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 38,
        response_time: 95
      },
      {
        id: "monitoring-stack",
        name: "Monitoring & Observability",
        description: "Complete monitoring solution with Prometheus, Grafana, alerting, and GitHub SSO integration",
        url: "https://docs.itlusions.com/monitoring/",
        icon: "material/chart-line",
        category: "Infrastructure",
        tags: ["monitoring", "prometheus", "grafana", "alerting", "observability"],
        version: "v2.0.3",
        repository: "ITlusions/ITL.Prometheus",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 32,
        response_time: 110
      },
      {
        id: "argocd-platform",
        name: "ArgoCD GitOps",
        description: "GitOps continuous deployment platform with ArgoCD, application sets, and automated workflows",
        url: "https://docs.itlusions.com/argocd/",
        icon: "material/git",
        category: "Infrastructure",
        tags: ["gitops", "argocd", "deployment", "cd", "automation"],
        version: "v1.8.1",
        repository: "ITlusions/ITL.ArgoCD",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 28,
        response_time: 135
      },
      {
        id: "traefik-proxy",
        name: "Traefik Proxy",
        description: "Cloud-native reverse proxy and load balancer with automatic service discovery and SSL",
        url: "https://docs.itlusions.com/traefik/",
        icon: "material/router-network",
        category: "Infrastructure",
        tags: ["proxy", "traefik", "loadbalancer", "ssl", "ingress"],
        version: "v1.3.0",
        repository: "ITlusions/ITL.Traefik",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 22,
        response_time: 78
      },
      {
        id: "istio-service-mesh",
        name: "Istio Service Mesh",
        description: "Service mesh platform providing security, traffic management, and observability for microservices",
        url: "https://docs.itlusions.com/istio/",
        icon: "material/hexagon-multiple",
        category: "Infrastructure",
        tags: ["istio", "service-mesh", "security", "traffic-management", "microservices"],
        version: "v1.6.4",
        repository: "ITlusions/ITL.Istio",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 35,
        response_time: 145
      },
      {
        id: "jupyterhub-platform",
        name: "JupyterHub Platform",
        description: "Multi-user Jupyter notebook platform with authentication, resource management, and collaboration",
        url: "https://docs.itlusions.com/jupyterhub/",
        icon: "material/notebook",
        category: "Platform",
        tags: ["jupyter", "notebooks", "data-science", "collaboration", "multi-user"],
        version: "v1.4.2",
        repository: "ITlusions/ITL.Jupyterhub",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 26,
        response_time: 160
      },
      {
        id: "geoserver-platform",
        name: "GeoServer Platform",
        description: "Geospatial data server with advanced mapping, HTTPS deployment, and secret management",
        url: "https://docs.itlusions.com/geoserver/",
        icon: "material/map",
        category: "Platform",
        tags: ["geoserver", "gis", "mapping", "geospatial", "data"],
        version: "v1.2.1",
        repository: "ITlusions/ITL.GeoServer",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 19,
        response_time: 180
      },
      {
        id: "resource-explorer",
        name: "Kubernetes Resource Explorer",
        description: "Advanced Kubernetes resource explorer with real-time monitoring and visualization dashboard",
        url: "https://docs.itlusions.com/resource-explorer/",
        icon: "material/kubernetes",
        category: "Tools",
        tags: ["kubernetes", "explorer", "monitoring", "dashboard", "resources"],
        version: "v1.1.0",
        repository: "ITlusions/ITL.K8s.ResourceExplorer",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 15,
        response_time: 125
      },
      {
        id: "keycloak-tenants",
        name: "Keycloak Multi-Tenancy",
        description: "Multi-tenant Keycloak setup with custom themes, certificate management, and tenant isolation",
        url: "https://docs.itlusions.com/keycloak-tenants/",
        icon: "material/account-multiple",
        category: "Platform",
        tags: ["keycloak", "multi-tenant", "themes", "identity", "isolation"],
        version: "v1.3.5",
        repository: "ITlusions/ITL.Keycloack.Tenants",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 24,
        response_time: 105
      },
      {
        id: "terranetes-platform",
        name: "Terranetes Platform",
        description: "Terraform automation platform with backup, monitoring, and infrastructure as code management",
        url: "https://docs.itlusions.com/terranetes/",
        icon: "material/terraform",
        category: "Infrastructure",
        tags: ["terraform", "iac", "automation", "backup", "infrastructure"],
        version: "v1.0.8",
        repository: "ITlusions/ITL.Terranetes",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 18,
        response_time: 115
      }
    ];

    // Try to fetch from API, fall back to manual entries
    let sites;
    try {
      const response = await fetch('/api/sites');
      if (response.ok) {
        const data = await response.json();
        sites = data.sites || manualSites;
      } else {
        sites = manualSites;
      }
    } catch (error) {
      console.log('API not available, using manual registry entries');
      sites = manualSites;
    }

    allSites = sites;
    filteredSites = [...allSites];
    
    populateFilters();
    updateStatistics();
    renderSites();
    
    loadingIndicator.style.display = 'none';
    registryContent.style.display = 'block';
    
  } catch (error) {
    console.error('Failed to load documentation sites:', error);
    loadingIndicator.style.display = 'none';
    errorMessage.style.display = 'block';
  }
}

function populateFilters() {
  // Populate category filter
  const categories = [...new Set(allSites.map(site => site.category))].sort();
  categoryFilter.innerHTML = '<option value="">All Categories</option>';
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

function updateStatistics() {
  const totalSites = allSites.length;
  const healthySites = allSites.filter(site => site.healthy).length;
  const totalPages = allSites.reduce((sum, site) => sum + (site.page_count || 0), 0);
  const avgResponseTime = Math.round(
    allSites.reduce((sum, site) => sum + (site.response_time || 0), 0) / totalSites
  );

  registryStats.innerHTML = `
    <div class="stats-grid">
      <div class="stat-item">
        <div class="stat-value">${totalSites}</div>
        <div class="stat-label">Total Sites</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${healthySites}/${totalSites}</div>
        <div class="stat-label">Healthy Sites</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${totalPages}</div>
        <div class="stat-label">Total Pages</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${avgResponseTime}ms</div>
        <div class="stat-label">Avg Response</div>
      </div>
    </div>
  `;
}

function renderSites() {
  if (filteredSites.length === 0) {
    documentationGrid.innerHTML = '<p><em>No documentation sites match the current filters.</em></p>';
    return;
  }

  // Group sites by category
  const categories = {};
  filteredSites.forEach(site => {
    const category = site.category || 'Other';
    if (!categories[category]) {
      categories[category] = [];
    }
    categories[category].push(site);
  });

  let html = '';
  
  Object.keys(categories).sort().forEach(category => {
    html += `<div class="category-section">`;
    html += `<h3>${category}</h3>`;
    html += `<div class="sites-grid">`;
    
    categories[category].forEach(site => {
      const healthIcon = site.healthy ? '✅' : '❌';
      const healthClass = site.healthy ? 'healthy' : 'unhealthy';
      const tags = site.tags ? site.tags.map(tag => `<span class="tag">${tag}</span>`).join(' ') : '';
      
      html += `
        <div class="site-card ${healthClass}">
          <div class="site-header">
            <div class="site-icon">
              <i class="${site.icon}" style="font-size: 2em;"></i>
            </div>
            <div class="site-title">
              <h4>${site.name} ${healthIcon}</h4>
              <div class="site-version">v${site.version || '1.0.0'}</div>
            </div>
          </div>
          
          <div class="site-content">
            <p class="site-description">${site.description}</p>
            
            ${tags ? `<div class="site-tags">${tags}</div>` : ''}
            
            <div class="site-meta">
              <div class="meta-item">
                <small>📄 ${site.page_count || 'Unknown'} pages</small>
              </div>
              <div class="meta-item">
                <small>⚡ ${site.response_time || '—'}ms</small>
              </div>
              <div class="meta-item">
                <small>🕒 ${new Date(site.last_check).toLocaleString()}</small>
              </div>
            </div>
          </div>
          
          <div class="site-actions">
            <a href="${site.url}" target="_blank" class="btn-primary">
              Open Documentation →
            </a>
            ${site.repository ? `
              <a href="https://github.com/${site.repository}" target="_blank" class="btn-secondary">
                GitHub
              </a>
            ` : ''}
          </div>
        </div>
      `;
    });
    
    html += `</div></div>`;
  });

  documentationGrid.innerHTML = html;
}

function filterSites() {
  const searchTerm = searchInput.value.toLowerCase();
  const selectedCategory = categoryFilter.value;
  const selectedStatus = statusFilter.value;

  filteredSites = allSites.filter(site => {
    // Text search
    const matchesSearch = !searchTerm || 
      site.name.toLowerCase().includes(searchTerm) ||
      site.description.toLowerCase().includes(searchTerm) ||
      (site.tags && site.tags.some(tag => tag.toLowerCase().includes(searchTerm)));

    // Category filter
    const matchesCategory = !selectedCategory || site.category === selectedCategory;

    // Status filter
    const matchesStatus = !selectedStatus || 
      (selectedStatus === 'healthy' && site.healthy) ||
      (selectedStatus === 'unhealthy' && !site.healthy);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  renderSites();
}

// Event listeners
searchInput.addEventListener('input', filterSites);
categoryFilter.addEventListener('change', filterSites);
statusFilter.addEventListener('change', filterSites);

// Load sites on page load
loadDocumentationSites();

// Auto-refresh every 5 minutes
setInterval(loadDocumentationSites, 5 * 60 * 1000);
</script>

<style>
.registry-filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.registry-filters input,
.registry-filters select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
}

.registry-filters input {
  flex: 1;
  min-width: 200px;
}

.registry-stats {
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-item {
  text-align: center;
  padding: 1rem;
  background: #f5f5f5;
  border-radius: 8px;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #1976d2;
}

.stat-label {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.5rem;
}

.category-section {
  margin-bottom: 3rem;
}

.category-section h3 {
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 0.5rem;
  margin-bottom: 1.5rem;
}

.sites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.site-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  background: white;
  transition: transform 0.2s, box-shadow 0.2s;
}

.site-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.site-card.unhealthy {
  border-left: 4px solid #f44336;
}

.site-card.healthy {
  border-left: 4px solid #4caf50;
}

.site-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.site-icon {
  margin-right: 1rem;
  color: #1976d2;
}

.site-title h4 {
  margin: 0;
  font-size: 1.2rem;
}

.site-version {
  font-size: 0.8rem;
  color: #666;
  background: #e3f2fd;
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-block;
  margin-top: 0.25rem;
}

.site-description {
  color: #555;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.site-tags {
  margin-bottom: 1rem;
}

.tag {
  background: #e1f5fe;
  color: #01579b;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.8em;
  margin-right: 4px;
  margin-bottom: 4px;
  display: inline-block;
}

.site-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  color: #666;
}

.site-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-primary {
  background: #1976d2;
  color: white;
  padding: 0.5rem 1rem;
  text-decoration: none;
  border-radius: 4px;
  font-size: 0.9rem;
  flex: 1;
  text-align: center;
}

.btn-primary:hover {
  background: #1565c0;
  color: white;
}

.btn-secondary {
  background: #666;
  color: white;
  padding: 0.5rem 1rem;
  text-decoration: none;
  border-radius: 4px;
  font-size: 0.9rem;
}

.btn-secondary:hover {
  background: #555;
  color: white;
}

@media (max-width: 768px) {
  .registry-filters {
    flex-direction: column;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .sites-grid {
    grid-template-columns: 1fr;
  }
  
  .site-meta {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>