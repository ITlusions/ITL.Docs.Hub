const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs-extra');
const axios = require('axios');
const path = require('path');
const promClient = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const DATA_FILE = process.env.NODE_ENV === 'test' 
  ? path.join(__dirname, 'data', 'test-sites.json')
  : path.join(__dirname, 'data', 'sites.json');

// Logging configuration
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const ENABLE_CONSOLE_LOGS = process.env.ENABLE_CONSOLE_LOGS === 'true';
const LOG_FORMAT = process.env.LOG_FORMAT || 'combined';

// Prometheus metrics setup
const register = new promClient.Registry();

// Add default metrics (CPU, memory, etc.)
promClient.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5],
  registers: [register]
});

const httpRequestsTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const sitesTotal = new promClient.Gauge({
  name: 'docs_hub_sites_total',
  help: 'Total number of registered documentation sites',
  registers: [register]
});

const healthySites = new promClient.Gauge({
  name: 'docs_hub_sites_healthy',
  help: 'Number of healthy documentation sites',
  registers: [register]
});

const sitesByCategoryGauge = new promClient.Gauge({
  name: 'docs_hub_sites_by_category',
  help: 'Number of sites per category',
  labelNames: ['category'],
  registers: [register]
});

const sitePagesTotal = new promClient.Gauge({
  name: 'docs_hub_site_pages_total',
  help: 'Total number of documentation pages across all sites',
  registers: [register]
});

const siteHealthCheckDuration = new promClient.Histogram({
  name: 'docs_hub_health_check_duration_seconds',
  help: 'Duration of site health checks in seconds',
  labelNames: ['site_id', 'site_name'],
  buckets: [0.5, 1, 2, 5, 10],
  registers: [register]
});

const siteHealthCheckErrors = new promClient.Counter({
  name: 'docs_hub_health_check_errors_total',
  help: 'Total number of health check errors',
  labelNames: ['site_id', 'site_name'],
  registers: [register]
});

// Enhanced logging function
function log(level, message, ...args) {
  if (!ENABLE_CONSOLE_LOGS) return;
  
  // Use local timezone (Amsterdam) for timestamps
  const now = new Date();
  const timestamp = now.toLocaleString('en-CA', { 
    timeZone: process.env.TZ || 'Europe/Amsterdam',
    year: 'numeric',
    month: '2-digit', 
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + '.' + now.getMilliseconds().toString().padStart(3, '0');
  
  const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  
  switch (level) {
    case 'error':
      console.error(logMessage, ...args);
      break;
    case 'warn':
      console.warn(logMessage, ...args);
      break;
    case 'info':
      console.info(logMessage, ...args);
      break;
    case 'debug':
      if (LOG_LEVEL === 'debug') {
        console.debug(logMessage, ...args);
      }
      break;
    default:
      console.log(logMessage, ...args);
  }
}

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Prometheus metrics middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    const labels = {
      method: req.method,
      route: route,
      status_code: res.statusCode
    };
    
    httpRequestDuration.observe(labels, duration);
    httpRequestsTotal.inc(labels);
  });
  
  next();
});

// HTTP request logging
if (ENABLE_CONSOLE_LOGS) {
  // Create custom morgan token for Amsterdam timezone
  morgan.token('amsterdam-date', () => {
    const now = new Date();
    return now.toLocaleString('en-CA', { 
      timeZone: process.env.TZ || 'Europe/Amsterdam',
      year: 'numeric',
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  });

  // Use custom format with Amsterdam timezone or fallback to LOG_FORMAT
  const customFormat = LOG_FORMAT === 'combined' || LOG_FORMAT === 'common' 
    ? ':remote-addr - :remote-user [:amsterdam-date] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"'
    : LOG_FORMAT;
    
  app.use(morgan(customFormat));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  skip: (req) => req.path === '/api/health' || req.path === '/metrics'
});
app.use('/api/', limiter);

// Registration rate limiting (more restrictive)
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 registrations per hour
  message: 'Too many registration attempts, please try again later.'
});

// Ensure data directory exists
async function ensureDataDir() {
  await fs.ensureDir(path.dirname(DATA_FILE));
  if (!await fs.pathExists(DATA_FILE)) {
    // Initialize with default sites configuration
    await initializeDefaultSites();
  } else {
    // Check if file exists but is empty, and populate with defaults
    const sites = await loadSites();
    if (!sites || sites.length === 0) {
      await initializeDefaultSites();
    }
  }
}

// Initialize with default ITL platform sites from the repo
async function initializeDefaultSites() {
  try {
    // Read the default sites configuration from the repo
    const defaultSitesPath = path.join(__dirname, 'data', 'sites.json');
    if (await fs.pathExists(defaultSitesPath)) {
      const defaultSites = await fs.readJson(defaultSitesPath);
      await fs.writeJson(DATA_FILE, defaultSites, { spaces: 2 });
      log('info', 'Initialized sites.json with default ITL platform configuration from repo');
    } else {
      // Fallback to empty array if default file doesn't exist
      await fs.writeJson(DATA_FILE, []);
      log('warn', 'Initialized sites.json with empty array (no default configuration found)');
    }
  } catch (error) {
    log('error', 'Error initializing default sites:', error);
    // Fallback to empty array on error
    await fs.writeJson(DATA_FILE, []);
  }
}

// Load sites from JSON file
async function loadSites() {
  try {
    const sites = await fs.readJson(DATA_FILE);
    updateSiteMetrics(sites);
    return sites;
  } catch (error) {
    log('error', 'Error loading sites:', error);
    return [];
  }
}

// Update Prometheus metrics based on current sites
function updateSiteMetrics(sites) {
  // Update total sites
  sitesTotal.set(sites.length);
  
  // Update healthy sites
  const healthyCount = sites.filter(site => site.healthy).length;
  healthySites.set(healthyCount);
  
  // Update sites by category
  const categoryCounts = sites.reduce((acc, site) => {
    const category = site.category || 'Other';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});
  
  // Reset all category gauges
  sitesByCategoryGauge.reset();
  
  // Set category counts
  Object.entries(categoryCounts).forEach(([category, count]) => {
    sitesByCategoryGauge.set({ category }, count);
  });
  
  // Update total pages
  const totalPages = sites.reduce((sum, site) => sum + (site.page_count || 0), 0);
  sitePagesTotal.set(totalPages);
}

// Save sites to JSON file
async function saveSites(sites) {
  try {
    await fs.writeJson(DATA_FILE, sites, { spaces: 2 });
    updateSiteMetrics(sites);
  } catch (error) {
    log('error', 'Error saving sites:', error);
    throw error;
  }
}

// Health check for a site
async function checkSiteHealth(url, siteId = 'unknown', siteName = 'unknown') {
  const start = Date.now();
  try {
    const response = await axios.get(url, { 
      timeout: 5000,
      validateStatus: (status) => status < 500 // Accept any status < 500 as healthy
    });
    const duration = (Date.now() - start) / 1000;
    siteHealthCheckDuration.observe({ site_id: siteId, site_name: siteName }, duration);
    return {
      healthy: true,
      status_code: response.status,
      response_time: Date.now()
    };
  } catch (error) {
    const duration = (Date.now() - start) / 1000;
    siteHealthCheckDuration.observe({ site_id: siteId, site_name: siteName }, duration);
    siteHealthCheckErrors.inc({ site_id: siteId, site_name: siteName });
    return {
      healthy: false,
      error: error.message,
      response_time: Date.now()
    };
  }
}

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

// Validation rules
const siteValidation = [
  body('name').isLength({ min: 1, max: 100 }).trim(),
  body('description').isLength({ min: 1, max: 500 }).trim(),
  body('url').isURL(),
  body('category').optional().isIn(['Platform', 'Applications', 'Tools', 'APIs', 'Operations', 'Other']),
  body('tags').optional().isArray(),
  body('icon').optional().isString(),
  body('version').optional().isString()
];

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    log('error', 'Metrics error:', error);
    res.status(500).end(error.message);
  }
});

// Get all sites
app.get('/api/sites', async (req, res) => {
  try {
    const sites = await loadSites();
    res.json(sites);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load sites' });
  }
});

// Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    const sites = await loadSites();
    
    const stats = {
      total_sites: sites.length,
      healthy_sites: sites.filter(site => site.healthy).length,
      total_pages: sites.reduce((sum, site) => sum + (site.page_count || 0), 0),
      categories: [...new Set(sites.map(site => site.category || 'Other'))].length,
      last_updated: sites.length > 0 ? Math.max(...sites.map(site => new Date(site.last_health_check || site.registered_at).getTime())) : Date.now(),
      sites_by_category: sites.reduce((acc, site) => {
        const category = site.category || 'Other';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {}),
      health_summary: {
        healthy: sites.filter(site => site.healthy).length,
        unhealthy: sites.filter(site => !site.healthy).length,
        unknown: sites.filter(site => site.healthy === undefined).length
      }
    };
    
    res.json(stats);
  } catch (error) {
    log('error', 'Stats error:', error);
    res.status(500).json({ error: 'Failed to load statistics' });
  }
});

// Get specific site
app.get('/api/sites/:id', async (req, res) => {
  try {
    const sites = await loadSites();
    const site = sites.find(s => s.id === req.params.id);
    
    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }
    
    res.json(site);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load site' });
  }
});

// Register new site (with authentication)
app.post('/api/register', registerLimiter, authenticate, siteValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const sites = await loadSites();
    
    // Check if URL already exists
    const existingSite = sites.find(s => s.url === req.body.url);
    if (existingSite) {
      return res.status(409).json({ error: 'Site with this URL already registered' });
    }

    // Check site health
    const healthCheck = await checkSiteHealth(req.body.url, 'new-site', req.body.name);
    
    const newSite = {
      id: uuidv4(),
      name: req.body.name,
      description: req.body.description,
      url: req.body.url,
      category: req.body.category || 'Other',
      tags: req.body.tags || [],
      icon: req.body.icon || 'material/book',
      version: req.body.version || '1.0.0',
      healthy: healthCheck.healthy,
      last_health_check: new Date().toISOString(),
      registered_at: new Date().toISOString(),
      registered_by: req.user.sub || 'unknown',
      page_count: 0 // Will be updated by health checks
    };

    sites.push(newSite);
    await saveSites(sites);

    res.status(201).json({
      message: 'Site registered successfully',
      site: newSite
    });
  } catch (error) {
    log('error', 'Registration error:', error);
    res.status(500).json({ error: 'Failed to register site' });
  }
});

// Update site (with authentication)
app.put('/api/sites/:id', authenticate, siteValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const sites = await loadSites();
    const siteIndex = sites.findIndex(s => s.id === req.params.id);
    
    if (siteIndex === -1) {
      return res.status(404).json({ error: 'Site not found' });
    }

    // Update site data
    const updatedSite = {
      ...sites[siteIndex],
      name: req.body.name,
      description: req.body.description,
      url: req.body.url,
      category: req.body.category || sites[siteIndex].category,
      tags: req.body.tags || sites[siteIndex].tags,
      icon: req.body.icon || sites[siteIndex].icon,
      version: req.body.version || sites[siteIndex].version,
      updated_at: new Date().toISOString(),
      updated_by: req.user.sub || 'unknown'
    };

    sites[siteIndex] = updatedSite;
    await saveSites(sites);

    res.json({
      message: 'Site updated successfully',
      site: updatedSite
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update site' });
  }
});

// Delete site (with authentication)
app.delete('/api/sites/:id', authenticate, async (req, res) => {
  try {
    const sites = await loadSites();
    const siteIndex = sites.findIndex(s => s.id === req.params.id);
    
    if (siteIndex === -1) {
      return res.status(404).json({ error: 'Site not found' });
    }

    sites.splice(siteIndex, 1);
    await saveSites(sites);

    res.json({ message: 'Site removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove site' });
  }
});

// Health check for specific site
app.get('/api/sites/:id/health', async (req, res) => {
  try {
    const sites = await loadSites();
    const site = sites.find(s => s.id === req.params.id);
    
    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    const healthCheck = await checkSiteHealth(site.url, site.id, site.name);
    
    // Update site health in storage
    site.healthy = healthCheck.healthy;
    site.last_health_check = new Date().toISOString();
    await saveSites(sites);

    res.json({
      site_id: site.id,
      url: site.url,
      ...healthCheck
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check site health' });
  }
});

// Generate API token (for development - in production use proper OAuth)
app.post('/api/auth/token', async (req, res) => {
  const { username, password } = req.body;
  
  // Simple auth for demo (use proper authentication in production)
  if (username === 'admin' && (password === process.env.ADMIN_PASSWORD || password === 'admin123')) {
    const token = jwt.sign(
      { sub: username, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token, expires_in: '24h' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Background health checker
async function runHealthChecks() {
  try {
    const sites = await loadSites();
    log('info', `Running health checks for ${sites.length} sites...`);
    
    for (const site of sites) {
      const healthCheck = await checkSiteHealth(site.url, site.id, site.name);
      site.healthy = healthCheck.healthy;
      site.last_health_check = new Date().toISOString();
    }
    
    await saveSites(sites);
    log('info', 'Health checks completed');
  } catch (error) {
    log('error', 'Health check error:', error);
  }
}

// Start server
async function startServer() {
  await ensureDataDir();
  
  app.listen(PORT, () => {
    log('info', `ITL Docs Hub API server running on port ${PORT}`);
    log('info', `Health endpoint: http://localhost:${PORT}/api/health`);
    log('info', `Sites endpoint: http://localhost:${PORT}/api/sites`);
    log('info', `Logging enabled: ${ENABLE_CONSOLE_LOGS}, Level: ${LOG_LEVEL}, Format: ${LOG_FORMAT}`);
  });
  
  // Run health checks every 5 minutes
  setInterval(runHealthChecks, 5 * 60 * 1000);
  
  // Run initial health check
  setTimeout(runHealthChecks, 5000);
}

// Start server only if this file is run directly (not required for testing)
if (require.main === module) {
  startServer().catch((error) => log('error', 'Server startup error:', error));
}

module.exports = app;