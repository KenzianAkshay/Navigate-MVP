#!/bin/bash
set -e
cd "$(dirname "$0")/.."
docker compose up --build -d
echo "Navigate is running."
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
