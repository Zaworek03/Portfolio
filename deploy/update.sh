#!/usr/bin/env bash
# Pobiera najnowszą wersję strony, buduje ją i podmienia pliki serwowane przez Caddy.
set -euo pipefail

REPO=/opt/portfolio
DEST=/srv/portfolio

# Adres publiczny trafia do linków hreflang i kanonicznych.
# Quick tunnel zmienia adres po restarcie — wtedy zaktualizuj ten plik i uruchom skrypt ponownie.
SITE_URL="$(cat /etc/portfolio-site-url 2>/dev/null || echo 'http://localhost')"
export SITE_URL

cd "$REPO"
git pull --ff-only
npm ci
npm run build

mkdir -p "$DEST"
rsync -a --delete dist/ "$DEST/"
echo "Zbudowano i wdrożono: $SITE_URL"
