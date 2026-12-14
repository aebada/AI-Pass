#!/usr/bin/env bash
# Lean Hostinger deploy: upload ONLY the static export (apps/web/out), never the git repo.
# Requires: FTP_HOST FTP_USER FTP_PASS  (FTP_REMOTE_DIR defaults to /)

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/apps/web/out"

: "${FTP_HOST:?Set FTP_HOST}"
: "${FTP_USER:?Set FTP_USER}"
: "${FTP_PASS:?Set FTP_PASS}"
FTP_REMOTE_DIR="${FTP_REMOTE_DIR:-/}"

if [[ ! -f "$OUT_DIR/index.html" ]]; then
  echo "Building static export..."
  "$ROOT/scripts/build-web-static.sh"
fi

# Drop RSC flight dumps locally
find "$OUT_DIR" -type f -name '*.txt' ! -name 'robots.txt' -delete

# Ensure .htaccess (with .txt redirect) is present
if [[ -f "$ROOT/apps/web/public/.htaccess" ]]; then
  cp "$ROOT/apps/web/public/.htaccess" "$OUT_DIR/.htaccess"
fi

# Also strip txt during build output as a safety net after mirror step in build script
find "$OUT_DIR" -type f -name '*.txt' ! -name 'robots.txt' -delete

if ! command -v lftp >/dev/null 2>&1; then
  echo "error: lftp required" >&2
  exit 1
fi

DELETE_FLAG=""
if [[ "${LEAN_DELETE:-0}" == "1" ]]; then
  DELETE_FLAG="--delete"
fi

EXCLUDE=(
  --exclude-glob 'downloads/*.dmg'
  --exclude-glob 'downloads/*.exe'
  --exclude-glob 'downloads/*.AppImage'
  --exclude-glob 'downloads/*.deb'
  --exclude-glob 'downloads/*.zip'
  --exclude-glob '**/*.map'
  --exclude-glob '**/*.txt'
)

echo "Lean upload $OUT_DIR -> ftp://${FTP_HOST}${FTP_REMOTE_DIR}"
lftp -u "$FTP_USER","$FTP_PASS" "ftp://${FTP_HOST}" -e "
  set ftp:ssl-allow no;
  set net:max-retries 4;
  set net:timeout 60;
  mirror -R -a --parallel=6 $DELETE_FLAG ${EXCLUDE[*]} $OUT_DIR $FTP_REMOTE_DIR;
  quit
"

echo "Purging stale RSC *.txt on remote..."
python3 "$ROOT/scripts/purge-remote-rsc-txt.py"

# Ensure robots.txt still present if we had one
if [[ -f "$OUT_DIR/robots.txt" ]]; then
  lftp -u "$FTP_USER","$FTP_PASS" "ftp://${FTP_HOST}" -e "
    set ftp:ssl-allow no;
    put -O ${FTP_REMOTE_DIR} $OUT_DIR/robots.txt;
    quit
  " || true
fi

echo "Lean deploy complete."
