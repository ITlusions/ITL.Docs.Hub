# API Testing Scripts

This directory contains simple test scripts to validate the ITL Docs Hub API functionality.

## Prerequisites

- API server running on `http://localhost:3000`
- Start with: `docker-compose up -d`

## Test Scripts

### PowerShell Test (Windows)
```powershell
.\test-api.ps1
```

### Bash Test (Linux/macOS)
```bash
chmod +x test-api.sh
./test-api.sh
```

## What the Tests Do

1. **Health Check** - Verify API is running
2. **Get Initial State** - Count existing sites
3. **Authentication** - Get API token
4. **Add Test Site** - Register a new documentation site
5. **Verify Addition** - Confirm site appears in registry
6. **Check Statistics** - Validate stats API
7. **Remove Test Site** - Clean up the test site
8. **Verify Removal** - Confirm site is gone
9. **Final Statistics** - Check final state

## Expected Output

The test should show:
- ✅ Green checkmarks for successful operations
- Site count increases by 1 after addition
- Site count returns to original after removal
- Statistics reflect the changes

## Troubleshooting

- If API is not running: `docker-compose up -d`
- If authentication fails: Check admin credentials in API
- If tests fail: Check API logs with `docker logs itldocshub-docs-api-1`

## Test Data

The test creates a site with:
- **Name**: "Test Documentation Site"
- **URL**: "https://docs.itlusions.com/test/"
- **Category**: "Platform"
- **Tags**: ["test", "api", "validation"]
- **Icon**: "material/flask"

The site is automatically cleaned up after testing.