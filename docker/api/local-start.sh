#!/bin/sh
set -e
pnpm --filter @ai-pass/db migrate:deploy
pnpm --filter @ai-pass/api-server seed:dist
exec node packages/api-server/dist/main.js
