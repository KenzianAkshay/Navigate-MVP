#!/bin/bash
set -e
cd "$(dirname "$0")/.."
docker compose down
echo "Navigate stopped."
