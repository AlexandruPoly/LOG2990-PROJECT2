#!/bin/sh
set -e

# Determine backend URL based on which server is available
BACKEND_URL=""
# Try host.docker.internal first (for server_labo in host network mode)
if wget -q -O /dev/null --timeout=2 http://host.docker.internal:8000/openapi.json 2>/dev/null; then
  BACKEND_URL="http://host.docker.internal:8000"
  echo "Found server on host network (labo mode)"
# Try server_sim in bridge network
elif wget -q -O /dev/null --timeout=2 http://server_sim:8000/openapi.json 2>/dev/null; then
  BACKEND_URL="http://server_sim:8000"
  echo "Found server_sim"
else
  echo "Waiting for backend (host:8000 or server_sim:8000)..."
  until wget -q -O /dev/null http://host.docker.internal:8000/openapi.json 2>/dev/null || wget -q -O /dev/null http://server_sim:8000/openapi.json 2>/dev/null; do
    sleep 1
  done
  # Check again which one is available
  if wget -q -O /dev/null --timeout=2 http://host.docker.internal:8000/openapi.json 2>/dev/null; then
    BACKEND_URL="http://host.docker.internal:8000"
  else
    BACKEND_URL="http://server_sim:8000"
  fi
fi

# Ensure Node dependencies are installed (Angular CLI lives in devDependencies)
echo "Ensuring node modules are installed..."
if [ ! -d node_modules ] || [ ! -f node_modules/.bin/ng ]; then
  if [ -f package-lock.json ]; then
    echo " Running npm ci..."
    npm ci
  else
    echo " Running npm install..."
    npm install
  fi
else
  echo "node_modules present."
fi

# Copying shared websocket types
echo "📦 Copying shared TypeScript types..."
mkdir -p src/types
cp -f /tmp/shared_types/*.d.ts src/types/

# Generate TypeScript types from FastAPI OpenAPI spec
echo "Generating API types from ${BACKEND_URL}..."
npx openapi-typescript ${BACKEND_URL}/openapi.json -o src/types/api.d.ts

# Start the frontend
echo "Starting frontend..."
npm run start -- --host 0.0.0.0 --port 4200