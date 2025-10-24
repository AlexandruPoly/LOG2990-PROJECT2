#!/bin/sh
set -e

# Wait for the backend to be available
echo "⏳ Waiting for backend (server:8000)..."
until nc -z server 8000; do
  sleep 1
done

# Generate TypeScript types from FastAPI OpenAPI spec
echo "⚙️ Generating API types..."
npx openapi-typescript http://server:8000/openapi.json -o src/types/api.d.ts

# Start the frontend
echo "🚀 Starting frontend..."
npm run start -- --host 0.0.0.0 --port 4200