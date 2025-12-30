#!/bin/bash

echo "🧪 Finance Control - Backend Testing Script"
echo "=========================================="
echo ""

# Check if PostgreSQL is running
echo "1️⃣ Checking PostgreSQL..."
if docker ps | grep -q finance-postgres; then
    echo "   ✅ PostgreSQL container is running"
else
    echo "   ⚠️  PostgreSQL container not found"
    echo "   Starting PostgreSQL..."
    docker run --name finance-postgres \
      -e POSTGRES_PASSWORD=postgres \
      -e POSTGRES_DB=finance_control \
      -p 5432:5432 \
      -d postgres:14
    echo "   ⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
fi

echo ""
echo "2️⃣ Testing database connection..."
cd backend
npx ts-node src/database-test.ts

echo ""
echo "3️⃣ Ready to start backend server!"
echo "   Run: cd backend && npm run start:dev"
echo ""
echo "4️⃣ Once server is running, test the API:"
echo "   Visit: http://localhost:3000"
echo "   Or run: curl http://localhost:3000"
