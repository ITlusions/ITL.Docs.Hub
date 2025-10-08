#!/bin/bash
# Simple test script to demonstrate adding and removing a test site via the API

echo "==== ITL Docs Hub API Test ===="
echo ""

API_BASE="http://localhost:3000/api"
TEST_SITE_NAME="Test Documentation Site"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
GRAY='\033[0;37m'
NC='\033[0m' # No Color

# Check if API is running
echo -e "${YELLOW}1. Checking if API is running...${NC}"
if response=$(curl -s "$API_BASE/health"); then
    echo -e "${GREEN}✅ API is healthy${NC}"
    echo -e "${GRAY}   Response: $response${NC}"
else
    echo -e "${RED}❌ API is not running or not accessible${NC}"
    echo -e "${YELLOW}   Please start the API with: docker-compose up -d${NC}"
    exit 1
fi

echo ""

# Get current sites count
echo -e "${YELLOW}2. Getting current sites...${NC}"
if initial_sites=$(curl -s "$API_BASE/sites"); then
    initial_count=$(echo "$initial_sites" | jq '. | length' 2>/dev/null || echo "0")
    echo -e "${GREEN}✅ Current sites count: $initial_count${NC}"
else
    echo -e "${RED}❌ Failed to get sites${NC}"
    exit 1
fi

echo ""

# Get authentication token
echo -e "${YELLOW}3. Getting authentication token...${NC}"
auth_response=$(curl -s -X POST "$API_BASE/auth/token" \
    -H "Content-Type: application/json" \
    -d '{"username": "admin", "password": "admin123"}')

if echo "$auth_response" | jq -e '.token' > /dev/null 2>&1; then
    token=$(echo "$auth_response" | jq -r '.token')
    expires_in=$(echo "$auth_response" | jq -r '.expires_in')
    echo -e "${GREEN}✅ Authentication successful${NC}"
    echo -e "${GRAY}   Token expires in: $expires_in${NC}"
else
    echo -e "${RED}❌ Authentication failed${NC}"
    echo -e "${RED}   Response: $auth_response${NC}"
    exit 1
fi

echo ""

# Add test site
echo -e "${YELLOW}4. Adding test site...${NC}"
test_site='{
    "name": "'"$TEST_SITE_NAME"'",
    "description": "A test documentation site for API validation",
    "url": "https://docs.itlusions.com/test/",
    "category": "Platform",
    "tags": ["test", "api", "validation"],
    "icon": "material/flask",
    "version": "1.0.0"
}'

add_response=$(curl -s -X POST "$API_BASE/register" \
    -H "Authorization: Bearer $token" \
    -H "Content-Type: application/json" \
    -d "$test_site")

if echo "$add_response" | jq -e '.site.id' > /dev/null 2>&1; then
    test_site_id=$(echo "$add_response" | jq -r '.site.id')
    site_name=$(echo "$add_response" | jq -r '.site.name')
    site_healthy=$(echo "$add_response" | jq -r '.site.healthy')
    echo -e "${GREEN}✅ Test site added successfully${NC}"
    echo -e "${GRAY}   Site ID: $test_site_id${NC}"
    echo -e "${GRAY}   Site Name: $site_name${NC}"
    echo -e "${GRAY}   Health Status: $site_healthy${NC}"
else
    echo -e "${RED}❌ Failed to add test site${NC}"
    echo -e "${RED}   Response: $add_response${NC}"
    exit 1
fi

echo ""

# Verify site was added
echo -e "${YELLOW}5. Verifying site was added...${NC}"
if updated_sites=$(curl -s "$API_BASE/sites"); then
    new_count=$(echo "$updated_sites" | jq '. | length' 2>/dev/null || echo "0")
    test_site_found=$(echo "$updated_sites" | jq --arg name "$TEST_SITE_NAME" '.[] | select(.name == $name)')
    
    if [ -n "$test_site_found" ]; then
        test_site_url=$(echo "$test_site_found" | jq -r '.url')
        echo -e "${GREEN}✅ Test site found in registry${NC}"
        echo -e "${GRAY}   Total sites: $new_count (was $initial_count)${NC}"
        echo -e "${GRAY}   Test site URL: $test_site_url${NC}"
    else
        echo -e "${RED}❌ Test site not found in registry${NC}"
        exit 1
    fi
else
    echo -e "${RED}❌ Failed to verify site addition${NC}"
    exit 1
fi

echo ""

# Check statistics
echo -e "${YELLOW}6. Checking updated statistics...${NC}"
if stats=$(curl -s "$API_BASE/stats"); then
    total_sites=$(echo "$stats" | jq -r '.total_sites')
    healthy_sites=$(echo "$stats" | jq -r '.healthy_sites')
    total_pages=$(echo "$stats" | jq -r '.total_pages')
    categories=$(echo "$stats" | jq -r '.categories')
    echo -e "${GREEN}✅ Statistics updated:${NC}"
    echo -e "${GRAY}   Total Sites: $total_sites${NC}"
    echo -e "${GRAY}   Healthy Sites: $healthy_sites${NC}"
    echo -e "${GRAY}   Total Pages: $total_pages${NC}"
    echo -e "${GRAY}   Categories: $categories${NC}"
else
    echo -e "${RED}❌ Failed to get statistics${NC}"
fi

echo ""

# Wait a moment
echo -e "${YELLOW}7. Waiting 2 seconds before cleanup...${NC}"
sleep 2

# Remove test site
echo -e "${YELLOW}8. Removing test site...${NC}"
delete_response=$(curl -s -X DELETE "$API_BASE/sites/$test_site_id" \
    -H "Authorization: Bearer $token")

if echo "$delete_response" | jq -e '.message' > /dev/null 2>&1; then
    message=$(echo "$delete_response" | jq -r '.message')
    echo -e "${GREEN}✅ Test site removed successfully${NC}"
    echo -e "${GRAY}   Message: $message${NC}"
else
    echo -e "${RED}❌ Failed to remove test site${NC}"
    echo -e "${RED}   Response: $delete_response${NC}"
    echo -e "${YELLOW}   You may need to manually clean up site ID: $test_site_id${NC}"
fi

echo ""

# Verify site was removed
echo -e "${YELLOW}9. Verifying site was removed...${NC}"
if final_sites=$(curl -s "$API_BASE/sites"); then
    final_count=$(echo "$final_sites" | jq '. | length' 2>/dev/null || echo "0")
    test_site_still_exists=$(echo "$final_sites" | jq --arg name "$TEST_SITE_NAME" '.[] | select(.name == $name)')
    
    if [ -z "$test_site_still_exists" ]; then
        echo -e "${GREEN}✅ Test site successfully removed${NC}"
        echo -e "${GRAY}   Final sites count: $final_count (back to $initial_count)${NC}"
    else
        echo -e "${RED}❌ Test site still exists in registry${NC}"
    fi
else
    echo -e "${RED}❌ Failed to verify site removal${NC}"
fi

echo ""

# Final statistics
echo -e "${YELLOW}10. Final statistics check...${NC}"
if final_stats=$(curl -s "$API_BASE/stats"); then
    total_sites=$(echo "$final_stats" | jq -r '.total_sites')
    healthy_sites=$(echo "$final_stats" | jq -r '.healthy_sites')
    total_pages=$(echo "$final_stats" | jq -r '.total_pages')
    echo -e "${GREEN}✅ Final statistics:${NC}"
    echo -e "${GRAY}   Total Sites: $total_sites${NC}"
    echo -e "${GRAY}   Healthy Sites: $healthy_sites${NC}"
    echo -e "${GRAY}   Total Pages: $total_pages${NC}"
else
    echo -e "${RED}❌ Failed to get final statistics${NC}"
fi

echo ""
echo -e "${CYAN}==== Test Complete ====${NC}"
echo -e "Test demonstrates:"
echo -e "${GRAY}  • API health checking${NC}"
echo -e "${GRAY}  • Authentication token retrieval${NC}"
echo -e "${GRAY}  • Site registration${NC}"
echo -e "${GRAY}  • Site listing and verification${NC}"
echo -e "${GRAY}  • Statistics API${NC}"
echo -e "${GRAY}  • Site deletion${NC}"
echo -e "${GRAY}  • Cleanup verification${NC}"