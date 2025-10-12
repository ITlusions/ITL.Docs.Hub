const request = require('supertest');
const app = require('../server');
const fs = require('fs-extra');
const path = require('path');

// Test data file path
const TEST_DATA_FILE = path.join(__dirname, '..', 'data', 'test-sites.json');

describe('ITL Docs Hub API', () => {
  let testToken;
  let testSiteId;

  beforeAll(async () => {
    // Ensure test data directory exists
    await fs.ensureDir(path.dirname(TEST_DATA_FILE));
    
    // Create empty test data file if it doesn't exist
    if (!await fs.pathExists(TEST_DATA_FILE)) {
      await fs.writeJson(TEST_DATA_FILE, []);
    }
  });

  afterAll(async () => {
    // Clean up test data file
    if (await fs.pathExists(TEST_DATA_FILE)) {
      await fs.remove(TEST_DATA_FILE);
    }
  });

  describe('Health Check', () => {
    test('GET /api/health should return healthy status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('version', '1.0.0');
    });
  });

  describe('Authentication', () => {
    test('POST /api/auth/token should return token with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/token')
        .send({
          username: 'admin',
          password: 'admin123'
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('expires_in', '24h');
      testToken = response.body.token;
    });

    test('POST /api/auth/token should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/token')
        .send({
          username: 'admin',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });
  });

  describe('Sites Management', () => {
    test('GET /api/sites should return empty array initially', async () => {
      const response = await request(app)
        .get('/api/sites')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    test('GET /api/stats should return statistics', async () => {
      const response = await request(app)
        .get('/api/stats')
        .expect(200);

      expect(response.body).toHaveProperty('total_sites');
      expect(response.body).toHaveProperty('healthy_sites');
      expect(response.body).toHaveProperty('total_pages');
      expect(response.body).toHaveProperty('categories');
      expect(response.body).toHaveProperty('sites_by_category');
      expect(response.body).toHaveProperty('health_summary');
    });

    test('POST /api/register should require authentication', async () => {
      const testSite = {
        name: 'Test Site',
        description: 'A test site',
        url: 'https://example.com',
        category: 'Platform'
      };

      const response = await request(app)
        .post('/api/register')
        .send(testSite)
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Access denied. No token provided.');
    });

    test('POST /api/register should create new site with valid data', async () => {
      const testSite = {
        name: 'Test Documentation Site',
        description: 'A test documentation site for API validation',
        url: 'https://docs.example.com/test/',
        category: 'Platform',
        tags: ['test', 'api'],
        icon: 'material/flask',
        version: '1.0.0'
      };

      const response = await request(app)
        .post('/api/register')
        .set('Authorization', `Bearer ${testToken}`)
        .send(testSite)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Site registered successfully');
      expect(response.body).toHaveProperty('site');
      expect(response.body.site).toHaveProperty('id');
      expect(response.body.site).toHaveProperty('name', testSite.name);
      expect(response.body.site).toHaveProperty('url', testSite.url);
      expect(response.body.site).toHaveProperty('category', testSite.category);
      
      testSiteId = response.body.site.id;
    });

    test('POST /api/register should reject invalid data', async () => {
      const invalidSite = {
        name: '', // Empty name should fail validation
        description: 'Valid description',
        url: 'not-a-valid-url', // Invalid URL
        category: 'Platform'
      };

      const response = await request(app)
        .post('/api/register')
        .set('Authorization', `Bearer ${testToken}`)
        .send(invalidSite)
        .expect(400);

      expect(response.body).toHaveProperty('errors');
      expect(Array.isArray(response.body.errors)).toBe(true);
    });

    test('GET /api/sites should return registered site', async () => {
      const response = await request(app)
        .get('/api/sites')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('id', testSiteId);
      expect(response.body[0]).toHaveProperty('name', 'Test Documentation Site');
    });

    test('GET /api/sites/:id should return specific site', async () => {
      const response = await request(app)
        .get(`/api/sites/${testSiteId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', testSiteId);
      expect(response.body).toHaveProperty('name', 'Test Documentation Site');
    });

    test('GET /api/sites/:id should return 404 for non-existent site', async () => {
      const response = await request(app)
        .get('/api/sites/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Site not found');
    });

    test('PUT /api/sites/:id should update existing site', async () => {
      const updatedSite = {
        name: 'Updated Test Site',
        description: 'Updated description',
        url: 'https://docs.example.com/updated/',
        category: 'Applications'
      };

      const response = await request(app)
        .put(`/api/sites/${testSiteId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send(updatedSite)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Site updated successfully');
      expect(response.body.site).toHaveProperty('name', 'Updated Test Site');
      expect(response.body.site).toHaveProperty('category', 'Applications');
    });

    test('DELETE /api/sites/:id should remove site', async () => {
      const response = await request(app)
        .delete(`/api/sites/${testSiteId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Site removed successfully');
    });

    test('GET /api/sites should be empty after deletion', async () => {
      const response = await request(app)
        .get('/api/sites')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });
  });

  describe('Rate Limiting', () => {
    test('Should handle multiple requests within limits', async () => {
      // Make several requests quickly
      const promises = Array(5).fill().map(() =>
        request(app).get('/api/health')
      );

      const responses = await Promise.all(promises);
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });

  describe('Error Handling', () => {
    test('Should return 404 for non-existent endpoints', async () => {
      const response = await request(app)
        .get('/api/non-existent')
        .expect(404);
    });

    test('Should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/auth/token')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);
    });
  });

  describe('Prometheus Metrics', () => {
    test('GET /metrics should return Prometheus metrics', async () => {
      const response = await request(app)
        .get('/metrics')
        .expect(200);

      expect(response.headers['content-type']).toContain('text/plain');
      expect(response.text).toContain('# HELP');
      expect(response.text).toContain('# TYPE');
    });

    test('Metrics should include custom application metrics', async () => {
      const response = await request(app)
        .get('/metrics')
        .expect(200);

      // Check for custom metrics
      expect(response.text).toContain('docs_hub_sites_total');
      expect(response.text).toContain('docs_hub_sites_healthy');
      expect(response.text).toContain('docs_hub_sites_by_category');
      expect(response.text).toContain('http_requests_total');
      expect(response.text).toContain('http_request_duration_seconds');
    });

    test('Metrics should include default Node.js metrics', async () => {
      const response = await request(app)
        .get('/metrics')
        .expect(200);

      // Check for default metrics
      expect(response.text).toContain('process_cpu_user_seconds_total');
      expect(response.text).toContain('nodejs_version_info');
    });

    test('Metrics endpoint should not be rate limited', async () => {
      // Make many requests to metrics endpoint
      const promises = Array(10).fill().map(() =>
        request(app).get('/metrics')
      );

      const responses = await Promise.all(promises);
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });
});