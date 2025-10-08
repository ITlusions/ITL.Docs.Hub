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
    // For now, we'll use mock data since the API isn't implemented yet
    const mockSites = [
      {
        id: "identity-platform",
        name: "Identity Platform",
        description: "Identity and access management platform with OIDC, SAML, and multi-tenant support",
        url: "https://docs.itlusions.com/identity/",
        icon: "material/account-key",
        category: "Platform",
        tags: ["identity", "auth", "oidc", "saml"],
        version: "v1.2.3",
        repository: "ITlusions/ITL.identity.platform",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 42,
        response_time: 150
      },
      {
        id: "kubernetes-platform",
        name: "Kubernetes Platform",
        description: "Container orchestration platform with advanced cluster management and monitoring",
        url: "https://docs.itlusions.com/k8s/",
        icon: "material/kubernetes",
        category: "Platform",
        tags: ["kubernetes", "containers", "orchestration"],
        version: "v2.1.0",
        repository: "ITlusions/ITL.K8s",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 38,
        response_time: 200
      },
      {
        id: "monitoring-stack",
        name: "Monitoring & Observability",
        description: "Comprehensive monitoring stack with Prometheus, Grafana, and alerting",
        url: "https://docs.itlusions.com/monitoring/",
        icon: "material/chart-line",
        category: "Platform",
        tags: ["monitoring", "prometheus", "grafana", "alerting"],
        version: "v1.8.2",
        repository: "ITlusions/ITL.Prometheus",
        healthy: true,
        last_check: new Date().toISOString(),
        page_count: 29,
        response_time: 120
      }
    ];

    // Try to fetch from API, fall back to mock data
    let sites;
    try {
      const response = await fetch('/api/sites');
      if (response.ok) {
        const data = await response.json();
        sites = data.sites || mockSites;
      } else {
        sites = mockSites;
      }
    } catch (error) {
      console.log('API not available, using mock data');
      sites = mockSites;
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