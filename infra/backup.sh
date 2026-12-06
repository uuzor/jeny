#!/usr/bin/env bash
# Nightly backup: pg_dump (jenyai + nango) → ./backups/, keep 14 days.
# Schedule on the VPS:  0 3 * * *  cd /opt/jenyai && bash infra/backup.sh
# Copy ./backups/ to Cloudflare R2 / another machine — same-box backups
# do not survive losing the box.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
STAMP=$(date +%F-%H%M)
docker compose --env-file infra/.env -f infra/docker-compose.yml exec -T postgres \
  pg_dumpall -U "${POSTGRES_USER:-jenyai}" | gzip > "backups/pg-$STAMP.sql.gz"
find backups -name 'pg-*.sql.gz' -mtime +14 -delete
echo "Wrote backups/pg-$STAMP.sql.gz"
