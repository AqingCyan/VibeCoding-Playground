#!/bin/bash

# Phase 3 集成测试脚本
# 测试所有前后端 API 集成

set -e

echo "=========================================="
echo "Phase 3 集成测试"
echo "=========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 计数器
PASSED=0
FAILED=0

# 测试函数
test_api() {
    local name=$1
    local url=$2
    local method=${3:-GET}
    local data=${4:-}

    echo -n "Testing $name... "

    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" "$url")
    elif [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -X POST -H "Content-Type: application/json" -d "$data" "$url")
    elif [ "$method" = "PUT" ]; then
        response=$(curl -s -w "\n%{http_code}" -X PUT -H "Content-Type: application/json" -d "$data" "$url")
    elif [ "$method" = "DELETE" ]; then
        response=$(curl -s -w "\n%{http_code}" -X DELETE "$url")
    fi

    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | sed '$d')

    if [[ "$http_code" =~ ^(200|201)$ ]]; then
        echo -e "${GREEN}✓ PASSED${NC} (HTTP $http_code)"
        ((PASSED++))
        return 0
    else
        echo -e "${RED}✗ FAILED${NC} (HTTP $http_code)"
        echo "Response: $body"
        ((FAILED++))
        return 1
    fi
}

BASE_URL="http://localhost:8000/api/v1"

echo "1. 基础连接测试"
echo "-------------------"
test_api "Health Check" "http://localhost:8000/health"
echo ""

echo "2. Tag API 测试"
echo "-------------------"
test_api "获取所有标签" "$BASE_URL/tags"
test_api "创建标签" "$BASE_URL/tags" "POST" '{"name":"测试标签","color":"#FF5733"}'

# 获取刚创建的标签 ID
TAG_ID=$(curl -s "$BASE_URL/tags" | python3 -c "import sys, json; tags = json.load(sys.stdin); print([t['id'] for t in tags if t['name'] == '测试标签'][0] if any(t['name'] == '测试标签' for t in tags) else '')")

if [ ! -z "$TAG_ID" ]; then
    test_api "更新标签" "$BASE_URL/tags/$TAG_ID" "PUT" '{"name":"测试标签-已更新","color":"#00FF00"}'
    test_api "删除标签" "$BASE_URL/tags/$TAG_ID" "DELETE"
fi
echo ""

echo "3. Ticket API 测试"
echo "-------------------"
test_api "获取所有 Tickets" "$BASE_URL/tickets"
test_api "按状态过滤 (pending)" "$BASE_URL/tickets?status=pending"
test_api "按状态过滤 (completed)" "$BASE_URL/tickets?status=completed"
test_api "搜索 Ticket" "$BASE_URL/tickets?search=bug"
test_api "创建 Ticket" "$BASE_URL/tickets" "POST" '{"title":"集成测试 Ticket","description":"这是一个测试","tag_ids":[]}'

# 获取刚创建的 Ticket ID
TICKET_ID=$(curl -s "$BASE_URL/tickets" | python3 -c "import sys, json; data = json.load(sys.stdin); print([t['id'] for t in data['tickets'] if t['title'] == '集成测试 Ticket'][0] if any(t['title'] == '集成测试 Ticket' for t in data['tickets']) else '')")

if [ ! -z "$TICKET_ID" ]; then
    test_api "获取单个 Ticket" "$BASE_URL/tickets/$TICKET_ID"
    test_api "更新 Ticket" "$BASE_URL/tickets/$TICKET_ID" "PUT" '{"title":"集成测试 Ticket - 已更新","description":"更新后的描述","status":"completed","tag_ids":[]}'
    test_api "切换 Ticket 状态" "$BASE_URL/tickets/$TICKET_ID/toggle-status" "PATCH"
    test_api "删除 Ticket" "$BASE_URL/tickets/$TICKET_ID" "DELETE"
fi
echo ""

echo "4. 过滤和组合查询测试"
echo "-------------------"
test_api "按标签过滤" "$BASE_URL/tickets?tags=1,2"
test_api "组合过滤" "$BASE_URL/tickets?status=pending&search=bug"
test_api "排序测试" "$BASE_URL/tickets?sort_by=created_at&sort_order=desc"
echo ""

echo "5. 错误处理测试"
echo "-------------------"
echo -n "测试 404 错误... "
http_code=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/tickets/999999")
if [ "$http_code" = "404" ]; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAILED${NC} (Expected 404, got $http_code)"
    ((FAILED++))
fi

echo -n "测试验证错误... "
response=$(curl -s -w "\n%{http_code}" -X POST -H "Content-Type: application/json" -d '{"description":"缺少标题"}' "$BASE_URL/tickets")
http_code=$(echo "$response" | tail -n 1)
if [ "$http_code" = "422" ]; then
    echo -e "${GREEN}✓ PASSED${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠ WARNING${NC} (Expected 422, got $http_code)"
    ((FAILED++))
fi
echo ""

echo "=========================================="
echo "测试结果汇总"
echo "=========================================="
echo -e "通过: ${GREEN}$PASSED${NC}"
echo -e "失败: ${RED}$FAILED${NC}"
echo "总计: $((PASSED + FAILED))"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ 所有测试通过！${NC}"
    exit 0
else
    echo -e "${RED}✗ 有 $FAILED 个测试失败${NC}"
    exit 1
fi
