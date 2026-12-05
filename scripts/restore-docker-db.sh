#!/bin/sh
set -e
cd "$(dirname "$0")/.."
if [ ! -f backups/portofolio.dump ]; then
  echo "Letakkan dump di backups/portofolio.dump" >&2
  exit 1
fi
docker compose up -d db
docker compose exec db pg_isready -U postgres -d Portofolio
docker compose exec -T db pg_restore -U postgres -d Portofolio --clean --if-exists --no-owner --no-acl /backups/portofolio.dump
echo "Database Docker sudah diisi dari dump lokal."
