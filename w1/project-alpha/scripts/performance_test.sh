#!/bin/bash

# Backend Performance Test
# 使用 curl 测试后端 API 性能

echo "=========================================="
echo "Backend Performance Analysis"
echo "=========================================="
echo ""

BASE_URL="http://localhost:8000/api/v1"
ITERATIONS=10

benchmark_endpoint() {
    local name=$1
    local url=$2
    local times=()

    echo -n "Benchmarking: $name... "

    for i in $(seq 1 $ITERATIONS); do
        time=$(curl -s -w "%{time_total}" -o /dev/null "$url")
        # Convert to milliseconds
        time_ms=$(echo "$time * 1000" | bc)
        times+=($time_ms)
    done

    # Calculate average
    total=0
    for t in "${times[@]}"; do
        total=$(echo "$total + $t" | bc)
    done
    avg=$(echo "scale=2; $total / ${#times[@]}" | bc)

    echo "${avg}ms"
    echo "$name|$avg"
}

echo "Running benchmarks ($ITERATIONS iterations each)..."
echo ""

results=""
results+=$(benchmark_endpoint "Health Check" "http://localhost:8000/health")
echo ""
results+=$(benchmark_endpoint "Get All Tags" "$BASE_URL/tags")
echo ""
results+=$(benchmark_endpoint "Get All Tickets" "$BASE_URL/tickets")
echo ""
results+=$(benchmark_endpoint "Filter Pending" "$BASE_URL/tickets?status=pending")
echo ""
results+=$(benchmark_endpoint "Search Tickets" "$BASE_URL/tickets?search=bug")
echo ""
results+=$(benchmark_endpoint "Filter by Tag" "$BASE_URL/tickets?tags=1")
echo ""
results+=$(benchmark_endpoint "Combined Filter" "$BASE_URL/tickets?status=pending&tags=1")
echo ""

echo "=========================================="
echo "Performance Summary"
echo "=========================================="
echo "$results" | column -t -s "|"
echo ""
echo "✓ Performance test completed"
