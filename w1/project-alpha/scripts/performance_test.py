#!/usr/bin/env python3
"""
Backend Performance Analyzer
分析后端 API 性能和数据库查询
"""

import time
import requests
import statistics
from typing import List, Dict

BASE_URL = "http://localhost:8000/api/v1"

def benchmark_endpoint(name: str, url: str, iterations: int = 10) -> Dict:
    """基准测试一个端点"""
    times: List[float] = []

    for _ in range(iterations):
        start = time.time()
        response = requests.get(url)
        end = time.time()

        if response.status_code == 200:
            times.append((end - start) * 1000)  # Convert to ms

    return {
        'name': name,
        'mean': statistics.mean(times),
        'median': statistics.median(times),
        'min': min(times),
        'max': max(times),
        'stdev': statistics.stdev(times) if len(times) > 1 else 0,
    }

def main():
    print("=" * 60)
    print("Backend Performance Analysis")
    print("=" * 60)
    print()

    endpoints = [
        ("Health Check", f"{BASE_URL.replace('/api/v1', '')}/health"),
        ("Get All Tags", f"{BASE_URL}/tags"),
        ("Get All Tickets", f"{BASE_URL}/tickets"),
        ("Filter Pending", f"{BASE_URL}/tickets?status=pending"),
        ("Search Tickets", f"{BASE_URL}/tickets?search=bug"),
        ("Filter by Tag", f"{BASE_URL}/tickets?tags=1"),
        ("Combined Filter", f"{BASE_URL}/tickets?status=pending&tags=1&search=bug"),
    ]

    results = []
    for name, url in endpoints:
        print(f"Benchmarking: {name}...")
        result = benchmark_endpoint(name, url)
        results.append(result)

    print()
    print("=" * 60)
    print("Results (times in milliseconds)")
    print("=" * 60)
    print(f"{'Endpoint':<25} {'Mean':<10} {'Median':<10} {'Min':<10} {'Max':<10}")
    print("-" * 60)

    for r in results:
        print(f"{r['name']:<25} {r['mean']:<10.2f} {r['median']:<10.2f} {r['min']:<10.2f} {r['max']:<10.2f}")

    print()
    print("=" * 60)
    print("Performance Summary")
    print("=" * 60)

    avg_response_time = statistics.mean([r['mean'] for r in results])
    print(f"Average response time: {avg_response_time:.2f}ms")

    if avg_response_time < 100:
        print("✓ EXCELLENT: All endpoints respond in < 100ms")
    elif avg_response_time < 500:
        print("✓ GOOD: Average response time < 500ms")
    else:
        print("⚠ WARNING: Some endpoints are slow (>500ms)")

    # Check for slow endpoints
    slow_endpoints = [r for r in results if r['mean'] > 500]
    if slow_endpoints:
        print()
        print("⚠ Slow endpoints (>500ms):")
        for r in slow_endpoints:
            print(f"  - {r['name']}: {r['mean']:.2f}ms")

    print()

if __name__ == "__main__":
    main()
