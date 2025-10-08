#!/usr/bin/env pwsh
# Simple test script to demonstrate adding and removing a test site via the API

Write-Host "==== ITL Docs Hub API Test ====" -ForegroundColor Cyan
Write-Host ""

$API_BASE = "http://localhost:3000/api"
$TEST_SITE_NAME = "Test Documentation Site"

# Check if API is running
Write-Host "1. Checking if API is running..." -ForegroundColor Yellow
try {
    $healthCheck = Invoke-RestMethod -Uri "$API_BASE/health" -Method GET
    Write-Host "✅ API is healthy: $($healthCheck.status)" -ForegroundColor Green
    Write-Host "   Timestamp: $($healthCheck.timestamp)" -ForegroundColor Gray
} catch {
    Write-Host "❌ API is not running or not accessible" -ForegroundColor Red
    Write-Host "   Please start the API with: docker-compose up -d" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Get current sites count
Write-Host "2. Getting current sites..." -ForegroundColor Yellow
try {
    $initialSites = Invoke-RestMethod -Uri "$API_BASE/sites" -Method GET
    $initialCount = $initialSites.Count
    Write-Host "✅ Current sites count: $initialCount" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get sites" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Get authentication token
Write-Host "3. Getting authentication token..." -ForegroundColor Yellow
$authBody = @{
    username = "admin"
    password = "admin123"
} | ConvertTo-Json

try {
    $authResponse = Invoke-RestMethod -Uri "$API_BASE/auth/token" -Method POST -Body $authBody -ContentType "application/json"
    $token = $authResponse.token
    Write-Host "✅ Authentication successful" -ForegroundColor Green
    Write-Host "   Token expires in: $($authResponse.expires_in)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Authentication failed" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Add test site
Write-Host "4. Adding test site..." -ForegroundColor Yellow
$testSite = @{
    name = $TEST_SITE_NAME
    description = "A test documentation site for API validation"
    url = "https://docs.itlusions.com/test/"
    category = "Platform"
    tags = @("test", "api", "validation")
    icon = "material/flask"
    version = "1.0.0"
} | ConvertTo-Json

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $addResponse = Invoke-RestMethod -Uri "$API_BASE/register" -Method POST -Body $testSite -Headers $headers
    $testSiteId = $addResponse.site.id
    Write-Host "✅ Test site added successfully" -ForegroundColor Green
    Write-Host "   Site ID: $testSiteId" -ForegroundColor Gray
    Write-Host "   Site Name: $($addResponse.site.name)" -ForegroundColor Gray
    Write-Host "   Health Status: $($addResponse.site.healthy)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to add test site" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Verify site was added
Write-Host "5. Verifying site was added..." -ForegroundColor Yellow
try {
    $updatedSites = Invoke-RestMethod -Uri "$API_BASE/sites" -Method GET
    $newCount = $updatedSites.Count
    $testSiteFound = $updatedSites | Where-Object { $_.name -eq $TEST_SITE_NAME }
    
    if ($testSiteFound) {
        Write-Host "✅ Test site found in registry" -ForegroundColor Green
        Write-Host "   Total sites: $newCount (was $initialCount)" -ForegroundColor Gray
        Write-Host "   Test site URL: $($testSiteFound.url)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Test site not found in registry" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Failed to verify site addition" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check statistics
Write-Host "6. Checking updated statistics..." -ForegroundColor Yellow
try {
    $stats = Invoke-RestMethod -Uri "$API_BASE/stats" -Method GET
    Write-Host "✅ Statistics updated:" -ForegroundColor Green
    Write-Host "   Total Sites: $($stats.total_sites)" -ForegroundColor Gray
    Write-Host "   Healthy Sites: $($stats.healthy_sites)" -ForegroundColor Gray
    Write-Host "   Total Pages: $($stats.total_pages)" -ForegroundColor Gray
    Write-Host "   Categories: $($stats.categories)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to get statistics" -ForegroundColor Red
}

Write-Host ""

# Wait a moment
Write-Host "7. Waiting 2 seconds before cleanup..." -ForegroundColor Yellow
Start-Sleep -Seconds 2

# Remove test site
Write-Host "8. Removing test site..." -ForegroundColor Yellow
try {
    $deleteResponse = Invoke-RestMethod -Uri "$API_BASE/sites/$testSiteId" -Method DELETE -Headers $headers
    Write-Host "✅ Test site removed successfully" -ForegroundColor Green
    Write-Host "   Message: $($deleteResponse.message)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to remove test site" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   You may need to manually clean up site ID: $testSiteId" -ForegroundColor Yellow
}

Write-Host ""

# Verify site was removed
Write-Host "9. Verifying site was removed..." -ForegroundColor Yellow
try {
    $finalSites = Invoke-RestMethod -Uri "$API_BASE/sites" -Method GET
    $finalCount = $finalSites.Count
    $testSiteStillExists = $finalSites | Where-Object { $_.name -eq $TEST_SITE_NAME }
    
    if (-not $testSiteStillExists) {
        Write-Host "✅ Test site successfully removed" -ForegroundColor Green
        Write-Host "   Final sites count: $finalCount (back to $initialCount)" -ForegroundColor Gray
    } else {
        Write-Host "❌ Test site still exists in registry" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Failed to verify site removal" -ForegroundColor Red
}

Write-Host ""

# Final statistics
Write-Host "10. Final statistics check..." -ForegroundColor Yellow
try {
    $finalStats = Invoke-RestMethod -Uri "$API_BASE/stats" -Method GET
    Write-Host "✅ Final statistics:" -ForegroundColor Green
    Write-Host "   Total Sites: $($finalStats.total_sites)" -ForegroundColor Gray
    Write-Host "   Healthy Sites: $($finalStats.healthy_sites)" -ForegroundColor Gray
    Write-Host "   Total Pages: $($finalStats.total_pages)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to get final statistics" -ForegroundColor Red
}

Write-Host ""
Write-Host "==== Test Complete ====" -ForegroundColor Cyan
Write-Host "Test demonstrates:" -ForegroundColor White
Write-Host "  • API health checking" -ForegroundColor Gray
Write-Host "  • Authentication token retrieval" -ForegroundColor Gray
Write-Host "  • Site registration" -ForegroundColor Gray
Write-Host "  • Site listing and verification" -ForegroundColor Gray
Write-Host "  • Statistics API" -ForegroundColor Gray
Write-Host "  • Site deletion" -ForegroundColor Gray
Write-Host "  • Cleanup verification" -ForegroundColor Gray