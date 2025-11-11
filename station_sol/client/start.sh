#!/bin/sh
set -e

# Wait for the backend on the host to be available (access via host.docker.internal)
echo "⏳ Waiting for backend (host.docker.internal:8000)..."
until wget -q -O /dev/null http://host.docker.internal:8000/openapi.json; do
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

# Copying shared websocket types
echo "📦 Copying shared TypeScript types..."
mkdir -p src/types
cp -f /tmp/shared_types/*.d.ts src/types/

# Generate TypeScript types from FastAPI OpenAPI spec (use host.docker.internal)
echo "⚙️ Generating API types..."
npx openapi-typescript http://host.docker.internal:8000/openapi.json -o src/types/api.d.ts

# Start the frontend
echo "🚀 Starting frontend..."
npm run start -- --host 0.0.0.0 --port 4200