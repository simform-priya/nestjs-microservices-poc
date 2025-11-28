#!/bin/bash

# Saga Pattern Test Script
# This script demonstrates the saga pattern with rollback capabilities

echo "=========================================="
echo "🔄 SAGA PATTERN DEMONSTRATION"
echo "=========================================="
echo ""
echo "This script will test the Saga Pattern implementation"
echo "with automatic rollback on failures."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# API Gateway URL
API_URL="http://localhost:3000/api"

echo -e "${BLUE}Prerequisites:${NC}"
echo "• All services must be running (docker-compose up)"
echo "• API Gateway should be accessible at $API_URL"
echo ""

# Function to wait for user
wait_for_user() {
    read -p "Press Enter to continue..."
    echo ""
}

# Function to make API call and pretty print
test_scenario() {
    local scenario_name="$1"
    local endpoint="$2"
    local data="$3"
    local expected="$4"
    
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}Test:${NC} $scenario_name"
    echo -e "${BLUE}Expected:${NC} $expected"
    echo ""
    echo -e "${BLUE}Request:${NC}"
    echo "curl -X POST $API_URL/$endpoint \\"
    echo "  -H 'Content-Type: application/json' \\"
    echo "  -d '$data'"
    echo ""
    echo -e "${BLUE}Response:${NC}"
    
    response=$(curl -s -X POST "$API_URL/$endpoint" \
        -H "Content-Type: application/json" \
        -d "$data")
    
    echo "$response" | python3 -m json.tool 2>/dev/null || echo "$response"
    echo ""
}

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}TEST 1: Check Initial Product Stock${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "Getting current stock for Product ID 1 (Laptop)..."
echo ""
curl -s "$API_URL/products/1" | python3 -m json.tool
echo ""
wait_for_user

test_scenario \
    "✅ SUCCESS: Valid Order Creation" \
    "orders" \
    '{"userId":1,"productId":1,"quantity":2}' \
    "Order created successfully, stock reduced by 2"

wait_for_user

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}Verifying Stock After Successful Order${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "Stock should be reduced by 2 (50 → 48)..."
echo ""
curl -s "$API_URL/products/1" | python3 -m json.tool
echo ""
wait_for_user

test_scenario \
    "❌ FAILURE: Invalid User (No Rollback Needed)" \
    "orders" \
    '{"userId":999,"productId":1,"quantity":2}' \
    "Error: User not found, saga fails at step 1"

wait_for_user

test_scenario \
    "❌ FAILURE: Insufficient Stock (Rollback Triggered)" \
    "orders" \
    '{"userId":1,"productId":1,"quantity":1000}' \
    "Error: Insufficient stock, no stock reserved"

wait_for_user

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}Verifying Stock After Failed Order${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "Stock should remain unchanged (48)..."
echo ""
curl -s "$API_URL/products/1" | python3 -m json.tool
echo ""
wait_for_user

test_scenario \
    "❌ FAILURE: Invalid Product (Rollback Triggered)" \
    "orders" \
    '{"userId":1,"productId":999,"quantity":2}' \
    "Error: Product not found, saga fails at step 2"

wait_for_user

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}Check All Orders Created${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "Only successful orders should be listed..."
echo ""
curl -s "$API_URL/orders" | python3 -m json.tool
echo ""

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ SAGA PATTERN DEMONSTRATION COMPLETE!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}Key Observations:${NC}"
echo "• ✅ Successful orders were created and stock was reduced"
echo "• ❌ Failed orders did NOT create order records"
echo "• 🔄 Stock was NOT reserved for failed orders"
echo "• 📊 System remains in consistent state"
echo ""
echo -e "${BLUE}To see detailed saga logs:${NC}"
echo "  docker-compose logs order-service | grep SAGA"
echo ""
echo -e "${BLUE}Documentation:${NC}"
echo "  • README.md - Full documentation"
echo "  • SAGA_FLOW_DIAGRAM.md - Visual flow diagrams"
echo "  • SAGA_QUICK_REFERENCE.md - Quick reference guide"
echo ""
