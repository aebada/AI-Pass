#!/usr/bin/env bash
# Smoke-test a deployed static AI-Pass site for broken pages and RSC .txt leaks.
# Usage: BASE_URL=https://aipass.space ./scripts/smoke-static-site.sh

set -euo pipefail

BASE_URL="${BASE_URL:-https://aipass.space}"
BASE_URL="${BASE_URL%/}"
FAIL=0

is_rsc_payload() {
  local file="$1"
  # True RSC dumps are plain text flight payloads, not HTML documents.
  if head -c 64 "$file" | rg -q '<!DOCTYPE|<html'; then
    return 1
  fi
  if head -n 5 "$file" | rg -q '^\$Sreact\.fragment|^[0-9]+:'; then
    return 0
  fi
  return 1
}

check_html() {
  local path="$1"
  local url="${BASE_URL}${path}"
  local tmp
  tmp="$(mktemp)"
  local code
  code="$(curl -sL -o "$tmp" -w '%{http_code}' --max-time 25 "$url" || echo 000)"
  if [[ "$code" != "200" ]]; then
    echo "FAIL $code $path"
    FAIL=1
  elif is_rsc_payload "$tmp"; then
    echo "FAIL RSC_PAYLOAD $path"
    FAIL=1
  elif ! rg -qi '<!doctype html|<html' "$tmp"; then
    echo "FAIL NOT_HTML $path"
    FAIL=1
  else
    echo "OK   $code $path"
  fi
  rm -f "$tmp"
}

check_txt_blocked() {
  local path="$1"
  local url="${BASE_URL}${path}"
  local tmp
  tmp="$(mktemp)"
  local code
  code="$(curl -sL -o "$tmp" -w '%{http_code}' --max-time 25 "$url" || echo 000)"
  if is_rsc_payload "$tmp"; then
    echo "FAIL TXT_LEAK $path"
    FAIL=1
  elif [[ "$code" == "200" ]] || [[ "$code" == "301" ]] || [[ "$code" == "302" ]] || [[ "$code" == "403" ]] || [[ "$code" == "404" ]]; then
    echo "OK   TXT->$code $path"
  else
    echo "FAIL TXT $code $path"
    FAIL=1
  fi
  rm -f "$tmp"
}

echo "Smoke testing $BASE_URL"
echo "=== HTML pages ==="
PAGES=(
  /
  /workspace/
  /workspace/chat/
  /workspace/store/
  /workspace/agents/
  /workspace/playground/
  /workspace/trust/
  /workspace/workflows/
  /workspace/knowledge/
  /workspace/wallet/
  /studio/
  /solutions/
  /solutions/interoperability/
  /solutions/explainability/
  /workspace/interop/
  /workspace/explainability/
  /docs/
  /docs/solutions/
  /docs/solutions/interoperability/
  /docs/solutions/explainability/
  /docs/technology/
  /docs/technology/interoperability/
  /docs/technology/explainability/
  /docs/chatbox/
  /login/
)

for p in "${PAGES[@]}"; do
  check_html "$p"
done

echo "=== RSC .txt must not leak ==="
TXTS=(
  /workspace/store.txt
  /workspace/chat.txt
  /workspace/agents.txt
  /workspace/playground.txt
  /workspace/trust.txt
  /studio.txt
  /docs.txt
)

for p in "${TXTS[@]}"; do
  check_txt_blocked "$p"
done

if [[ "$FAIL" -ne 0 ]]; then
  echo "SMOKE FAILED"
  exit 1
fi
echo "SMOKE PASSED"
