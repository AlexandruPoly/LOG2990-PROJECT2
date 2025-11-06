#!/bin/sh
set -e

# Wait for the backend to be available
echo "⏳ Waiting for backend (server:8000)..."
until nc -z server_sim 8000; do
  echo "⏳ Backend not available yet, retrying..."
  sleep 1
done

# Ensure Node dependencies are installed (Angular CLI lives in devDependencies)
echo "📦 Ensuring node modules are installed..."
if [ ! -d node_modules ] || [ ! -f node_modules/.bin/ng ]; then
  if [ -f package-lock.json ]; then
    echo "➡️  Running npm ci..."
    npm ci
  else
    echo "➡️  Running npm install..."
    npm install
  fi
else
  echo "✅ node_modules present."
fi

# Generate TypeScript types from FastAPI OpenAPI spec
echo "⚙️ Generating API types..."
npx openapi-typescript http://server_sim:8000/openapi.json -o src/types/api.d.ts

# Start the frontend
echo "🚀 Starting frontend..."
npm run start -- --host 0.0.0.0 --port 4200