# ITL Documentation Hub API

## Environment Variables

Create a `.env` file with the following variables:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ADMIN_PASSWORD=your-admin-password
NODE_ENV=development
```

## Installation

```bash
cd api
npm install
```

## Development

```bash
# Start development server with auto-reload
npm run dev

# Or start normally
npm start
```

## Testing

```bash
npm test
```

## API Endpoints

### Authentication
- `POST /api/auth/token` - Get API token

### Sites Management
- `GET /api/sites` - List all registered sites
- `GET /api/sites/:id` - Get specific site
- `POST /api/register` - Register new site (requires auth)
- `PUT /api/sites/:id` - Update site (requires auth)
- `DELETE /api/sites/:id` - Remove site (requires auth)

### Health Monitoring
- `GET /api/health` - API health check
- `GET /api/sites/:id/health` - Check specific site health

## Example Usage

### Get API Token
```bash
curl -X POST http://localhost:3000/api/auth/token \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

### Register Site
```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "My Documentation",
    "description": "My awesome documentation site",
    "url": "https://my-docs.com",
    "category": "Platform",
    "tags": ["api", "guide"],
    "version": "v1.0.0"
  }'
```

### List Sites
```bash
curl http://localhost:3000/api/sites
```