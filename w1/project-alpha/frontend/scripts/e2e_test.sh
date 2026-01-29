#!/bin/bash

# E2E Functional Test Script
# 测试完整用户流程

set -e  # Exit on error

BASE_URL="http://localhost:8000/api/v1"
TESTS_PASSED=0
TESTS_FAILED=0

# 颜色输出
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=========================================="
echo "端到端功能测试"
echo "=========================================="
echo ""

# 测试函数
test_case() {
    local description=$1
    echo -n "Testing: $description... "
}

pass() {
    echo -e "${GREEN}✓ PASS${NC}"
    ((TESTS_PASSED++))
}

fail() {
    local message=$1
    echo -e "${RED}✗ FAIL${NC}"
    echo -e "${RED}  Error: $message${NC}"
    ((TESTS_FAILED++))
}

# 清理测试数据
cleanup() {
    echo ""
    echo "=========================================="
    echo "清理测试数据..."
    echo "=========================================="

    # 删除所有测试创建的 tickets 和 tags
    # 注意：这会删除所有数据，仅在测试环境使用
}

# 1. 标签管理测试
echo "1. 标签管理功能测试"
echo "----------------------------------------"

## 1.1 创建标签
test_case "创建标签 'E2E-Test-Bug'"
TAG_RESPONSE=$(curl -s -X POST "$BASE_URL/tags" \
    -H "Content-Type: application/json" \
    -d '{"name":"E2E-Test-Bug","color":"#ef4444"}')

TAG_ID=$(echo $TAG_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*')
if [ ! -z "$TAG_ID" ]; then
    pass
    echo "  Created tag ID: $TAG_ID"
else
    fail "Failed to create tag"
fi

## 1.2 获取标签列表
test_case "获取标签列表"
TAGS_LIST=$(curl -s "$BASE_URL/tags")
if echo "$TAGS_LIST" | grep -q "E2E-Test-Bug"; then
    pass
    TAG_COUNT=$(echo "$TAGS_LIST" | grep -o '"id":' | wc -l)
    echo "  Total tags: $TAG_COUNT"
else
    fail "Tag not found in list"
fi

## 1.3 更新标签
test_case "更新标签名称"
UPDATE_RESPONSE=$(curl -s -X PUT "$BASE_URL/tags/$TAG_ID" \
    -H "Content-Type: application/json" \
    -d '{"name":"E2E-Test-Critical-Bug","color":"#dc2626"}')

if echo "$UPDATE_RESPONSE" | grep -q "E2E-Test-Critical-Bug"; then
    pass
else
    fail "Failed to update tag"
fi

## 1.4 获取单个标签
test_case "获取单个标签"
TAG_DETAIL=$(curl -s "$BASE_URL/tags/$TAG_ID")
if echo "$TAG_DETAIL" | grep -q "E2E-Test-Critical-Bug"; then
    pass
else
    fail "Failed to get tag detail"
fi

echo ""
echo "2. Ticket 管理功能测试"
echo "----------------------------------------"

## 2.1 创建 Ticket（无标签）
test_case "创建 Ticket（无标签）"
TICKET1_RESPONSE=$(curl -s -X POST "$BASE_URL/tickets" \
    -H "Content-Type: application/json" \
    -d '{
        "title":"E2E Test - 修复登录问题",
        "description":"这是一个 E2E 测试 ticket",
        "status":"pending"
    }')

TICKET1_ID=$(echo $TICKET1_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*')
if [ ! -z "$TICKET1_ID" ]; then
    pass
    echo "  Created ticket ID: $TICKET1_ID"
else
    fail "Failed to create ticket"
fi

## 2.2 创建 Ticket（带标签）
test_case "创建 Ticket（带标签）"
TICKET2_RESPONSE=$(curl -s -X POST "$BASE_URL/tickets" \
    -H "Content-Type: application/json" \
    -d "{
        \"title\":\"E2E Test - 性能优化\",
        \"description\":\"优化页面加载速度\",
        \"status\":\"in_progress\",
        \"tag_ids\":[$TAG_ID]
    }")

TICKET2_ID=$(echo $TICKET2_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*')
if [ ! -z "$TICKET2_ID" ]; then
    pass
    echo "  Created ticket ID: $TICKET2_ID"
else
    fail "Failed to create ticket with tags"
fi

## 2.3 获取 Ticket 列表
test_case "获取 Ticket 列表"
TICKETS_LIST=$(curl -s "$BASE_URL/tickets")
if echo "$TICKETS_LIST" | grep -q "E2E Test"; then
    pass
    TICKET_COUNT=$(echo "$TICKETS_LIST" | grep -o '"id":' | wc -l)
    echo "  Total tickets: $TICKET_COUNT"
else
    fail "Tickets not found in list"
fi

## 2.4 获取单个 Ticket
test_case "获取单个 Ticket"
TICKET_DETAIL=$(curl -s "$BASE_URL/tickets/$TICKET1_ID")
if echo "$TICKET_DETAIL" | grep -q "E2E Test - 修复登录问题"; then
    pass
else
    fail "Failed to get ticket detail"
fi

## 2.5 更新 Ticket
test_case "更新 Ticket 状态"
UPDATE_TICKET_RESPONSE=$(curl -s -X PUT "$BASE_URL/tickets/$TICKET1_ID" \
    -H "Content-Type: application/json" \
    -d '{
        "title":"E2E Test - 修复登录问题",
        "description":"已修复",
        "status":"completed"
    }')

if echo "$UPDATE_TICKET_RESPONSE" | grep -q "completed"; then
    pass
else
    fail "Failed to update ticket"
fi

## 2.6 添加标签到 Ticket
test_case "添加标签到 Ticket"
UPDATE_WITH_TAG=$(curl -s -X PUT "$BASE_URL/tickets/$TICKET1_ID" \
    -H "Content-Type: application/json" \
    -d "{
        \"title\":\"E2E Test - 修复登录问题\",
        \"description\":\"已修复\",
        \"status\":\"completed\",
        \"tag_ids\":[$TAG_ID]
    }")

if echo "$UPDATE_WITH_TAG" | grep -q "\"id\":$TAG_ID"; then
    pass
else
    fail "Failed to add tag to ticket"
fi

echo ""
echo "3. 搜索和过滤功能测试"
echo "----------------------------------------"

## 3.1 按状态过滤
test_case "过滤 pending 状态的 Ticket"
PENDING_TICKETS=$(curl -s "$BASE_URL/tickets?status=pending")
# 检查是否不包含 completed 状态的 ticket
if ! echo "$PENDING_TICKETS" | grep -q "E2E Test - 修复登录问题"; then
    pass
else
    fail "Status filter not working"
fi

test_case "过滤 completed 状态的 Ticket"
COMPLETED_TICKETS=$(curl -s "$BASE_URL/tickets?status=completed")
if echo "$COMPLETED_TICKETS" | grep -q "E2E Test - 修复登录问题"; then
    pass
else
    fail "Status filter not working for completed"
fi

## 3.2 搜索功能
test_case "搜索 '登录' 关键词"
SEARCH_RESULT=$(curl -s "$BASE_URL/tickets?search=登录")
if echo "$SEARCH_RESULT" | grep -q "E2E Test - 修复登录问题"; then
    pass
else
    fail "Search not working"
fi

test_case "搜索不存在的关键词"
EMPTY_SEARCH=$(curl -s "$BASE_URL/tickets?search=不存在的关键词xyz")
if echo "$EMPTY_SEARCH" | grep -q '\[\]'; then
    pass
else
    fail "Empty search should return empty array"
fi

## 3.3 按标签过滤
test_case "按标签过滤 Ticket"
TAG_FILTER=$(curl -s "$BASE_URL/tickets?tags=$TAG_ID")
if echo "$TAG_FILTER" | grep -q "E2E Test"; then
    pass
    FILTERED_COUNT=$(echo "$TAG_FILTER" | grep -o '"id":' | wc -l)
    echo "  Tickets with tag: $FILTERED_COUNT"
else
    fail "Tag filter not working"
fi

## 3.4 组合过滤
test_case "组合过滤（状态 + 标签）"
COMBINED_FILTER=$(curl -s "$BASE_URL/tickets?status=completed&tags=$TAG_ID")
if echo "$COMBINED_FILTER" | grep -q "E2E Test - 修复登录问题"; then
    pass
else
    fail "Combined filter not working"
fi

echo ""
echo "4. 排序功能测试"
echo "----------------------------------------"

## 4.1 按创建时间排序
test_case "按创建时间降序排序"
SORT_DESC=$(curl -s "$BASE_URL/tickets?sort=-created_at")
# 简单检查是否返回数据
if echo "$SORT_DESC" | grep -q '"id":'; then
    pass
else
    fail "Sort by created_at desc not working"
fi

test_case "按创建时间升序排序"
SORT_ASC=$(curl -s "$BASE_URL/tickets?sort=created_at")
if echo "$SORT_ASC" | grep -q '"id":'; then
    pass
else
    fail "Sort by created_at asc not working"
fi

## 4.2 按更新时间排序
test_case "按更新时间排序"
SORT_UPDATED=$(curl -s "$BASE_URL/tickets?sort=-updated_at")
if echo "$SORT_UPDATED" | grep -q '"id":'; then
    pass
else
    fail "Sort by updated_at not working"
fi

echo ""
echo "5. 删除功能测试"
echo "----------------------------------------"

## 5.1 删除 Ticket
test_case "删除 Ticket"
DELETE_TICKET=$(curl -s -X DELETE "$BASE_URL/tickets/$TICKET1_ID")
# 验证删除后无法获取
VERIFY_DELETE=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/tickets/$TICKET1_ID")
if [ "$VERIFY_DELETE" = "404" ]; then
    pass
else
    fail "Ticket not deleted or still accessible"
fi

## 5.2 删除第二个 Ticket
test_case "删除第二个 Ticket"
curl -s -X DELETE "$BASE_URL/tickets/$TICKET2_ID" > /dev/null
VERIFY_DELETE2=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/tickets/$TICKET2_ID")
if [ "$VERIFY_DELETE2" = "404" ]; then
    pass
else
    fail "Second ticket not deleted"
fi

## 5.3 删除标签
test_case "删除标签"
curl -s -X DELETE "$BASE_URL/tags/$TAG_ID" > /dev/null
VERIFY_TAG_DELETE=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/tags/$TAG_ID")
if [ "$VERIFY_TAG_DELETE" = "404" ]; then
    pass
else
    fail "Tag not deleted"
fi

echo ""
echo "6. 错误处理测试"
echo "----------------------------------------"

## 6.1 访问不存在的资源
test_case "访问不存在的 Ticket（404）"
NOT_FOUND=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/tickets/99999")
if [ "$NOT_FOUND" = "404" ]; then
    pass
else
    fail "Should return 404 for non-existent ticket"
fi

## 6.2 无效的请求数据
test_case "创建空标题的 Ticket（422）"
INVALID_TICKET=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/tickets" \
    -H "Content-Type: application/json" \
    -d '{"title":"","description":"test","status":"pending"}')

HTTP_CODE=$(echo "$INVALID_TICKET" | tail -n 1)
if [ "$HTTP_CODE" = "422" ]; then
    pass
else
    fail "Should return 422 for invalid data, got $HTTP_CODE"
fi

## 6.3 无效的状态值
test_case "创建无效状态的 Ticket（422）"
INVALID_STATUS=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/tickets" \
    -H "Content-Type: application/json" \
    -d '{"title":"Test","description":"test","status":"invalid_status"}')

HTTP_CODE=$(echo "$INVALID_STATUS" | tail -n 1)
if [ "$HTTP_CODE" = "422" ]; then
    pass
else
    fail "Should return 422 for invalid status"
fi

echo ""
echo "=========================================="
echo "测试总结"
echo "=========================================="
echo -e "通过: ${GREEN}$TESTS_PASSED${NC}"
echo -e "失败: ${RED}$TESTS_FAILED${NC}"
echo "总计: $((TESTS_PASSED + TESTS_FAILED))"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ 所有测试通过！${NC}"
    exit 0
else
    echo -e "${RED}✗ 有 $TESTS_FAILED 个测试失败${NC}"
    exit 1
fi
