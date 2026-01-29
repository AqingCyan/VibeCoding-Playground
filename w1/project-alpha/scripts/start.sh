#!/bin/bash

# Quick start script for Project Alpha backend

echo "🚀 Starting Project Alpha Backend..."

# Change to backend directory
cd "$(dirname "$0")/../backend" || exit

# Check if virtual environment exists
if [ ! -d ".venv" ] && [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
if [ -d ".venv" ]; then
    source .venv/bin/activate
elif [ -d "venv" ]; then
    source venv/bin/activate
fi

# Install dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your configuration"
fi

# Run migrations
echo "🗄️  Running database migrations..."
alembic upgrade head

# Start server
echo "✅ Starting server on http://localhost:8000"
echo "📚 API docs at http://localhost:8000/api/docs"
uvicorn app.main:app --reload --port 8000
