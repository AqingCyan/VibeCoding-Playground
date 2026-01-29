#!/bin/bash

# =====================================================
# Project Alpha - Database Seed Script
# =====================================================
# This script loads seed data into the database
# =====================================================

set -e  # Exit on error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Database configuration
DB_NAME="project_alpha"
DB_USER="ticketuser"
DB_PASSWORD="ticketpass"
DB_HOST="localhost"
DB_PORT="5432"

# Get the script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SEED_FILE="$SCRIPT_DIR/seed.sql"

echo -e "${BLUE}=================================================${NC}"
echo -e "${BLUE}Project Alpha - Database Seed Script${NC}"
echo -e "${BLUE}=================================================${NC}"
echo ""

# Check if seed.sql exists
if [ ! -f "$SEED_FILE" ]; then
    echo -e "${RED}❌ Error: seed.sql not found at $SEED_FILE${NC}"
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ Error: PostgreSQL (psql) is not installed or not in PATH${NC}"
    echo -e "${YELLOW}Please install PostgreSQL first${NC}"
    exit 1
fi

# Check if database exists
echo -e "${YELLOW}📊 Checking database connection...${NC}"
if ! PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT 1;" &> /dev/null; then
    echo -e "${RED}❌ Error: Cannot connect to database${NC}"
    echo -e "${YELLOW}Please ensure:${NC}"
    echo "  - PostgreSQL is running"
    echo "  - Database '$DB_NAME' exists"
    echo "  - User '$DB_USER' has access"
    exit 1
fi

echo -e "${GREEN}✓ Database connection successful${NC}"
echo ""

# Ask for confirmation
echo -e "${YELLOW}⚠️  WARNING: This will delete all existing data!${NC}"
echo -e "${YELLOW}The following tables will be cleared:${NC}"
echo "  - ticket_tags (associations)"
echo "  - tickets"
echo "  - tags"
echo ""
read -p "Are you sure you want to continue? (yes/no): " -r
echo ""

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo -e "${BLUE}Operation cancelled${NC}"
    exit 0
fi

# Load seed data
echo -e "${YELLOW}🌱 Loading seed data...${NC}"
if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "$SEED_FILE"; then
    echo ""
    echo -e "${GREEN}✓ Seed data loaded successfully!${NC}"
else
    echo ""
    echo -e "${RED}❌ Error loading seed data${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}=================================================${NC}"
echo -e "${GREEN}📊 Database Statistics${NC}"
echo -e "${BLUE}=================================================${NC}"

# Show statistics
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME << EOF
\echo
\echo '=== Tag Count ==='
SELECT COUNT(*) as total_tags FROM tags;

\echo
\echo '=== Ticket Count by Status ==='
SELECT status, COUNT(*) as count FROM tickets GROUP BY status ORDER BY status;

\echo
\echo '=== Total Ticket-Tag Associations ==='
SELECT COUNT(*) as total_associations FROM ticket_tags;

\echo
\echo '=== Top 10 Tags by Usage ==='
SELECT 
    t.name as tag_name, 
    t.color,
    COUNT(tt.ticket_id) as ticket_count 
FROM tags t 
LEFT JOIN ticket_tags tt ON t.id = tt.tag_id 
GROUP BY t.id, t.name, t.color 
ORDER BY ticket_count DESC, t.name
LIMIT 10;

\echo
\echo '=== Sample Tickets ==='
SELECT 
    tickets.id,
    LEFT(tickets.title, 50) as title,
    tickets.status,
    STRING_AGG(tags.name, ', ' ORDER BY tags.name) as tags
FROM tickets
LEFT JOIN ticket_tags ON tickets.id = ticket_tags.ticket_id
LEFT JOIN tags ON ticket_tags.tag_id = tags.id
GROUP BY tickets.id, tickets.title, tickets.status
ORDER BY tickets.id
LIMIT 5;
EOF

echo ""
echo -e "${BLUE}=================================================${NC}"
echo -e "${GREEN}✅ Seed process completed successfully!${NC}"
echo -e "${BLUE}=================================================${NC}"
echo ""
echo -e "${YELLOW}You can now:${NC}"
echo "  - Start the backend: cd backend && source venv/bin/activate && uvicorn app.main:app --reload"
echo "  - Start the frontend: cd frontend && pnpm dev"
echo "  - View API docs: http://localhost:8000/api/docs"
echo ""
