#!/usr/bin/env bash
# From a SEPARATE Node process, call MicroService01Facade / MicroService02Facade over WS.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="${1:-/workspace/conversions/thejams-rabbitmq-microservices-test.log}"
LOGDIR="${LOGDIR:-/tmp/gg-logs-thejams-rabbitmq}"
export MS01_GRAFT_HOST="${MS01_GRAFT_HOST:-ws://127.0.0.1:21380/ws}"
export MS02_GRAFT_HOST="${MS02_GRAFT_HOST:-ws://127.0.0.1:21390/ws}"
export PATH="${HOME}/.local/bin:/home/box/.local/bin:${PATH}"
SMOKE_DIR="${SMOKE_DIR:-/tmp/smoke-thejams-rabbitmq}"
mkdir -p "$SMOKE_DIR"
test -d "$SMOKE_DIR/node_modules/hypertube-nodejs-sdk"
cp -f "$ROOT/scripts/SmokeRemote.js" "$SMOKE_DIR/SmokeRemote.js"
echo "==== graftcode-min smoke ====" | tee "$LOG"
(cd "$SMOKE_DIR" && node SmokeRemote.js) 2>&1 | tee -a "$LOG"
tail -20 "$LOGDIR/ms01.gg.log" | tee -a "$LOG" || true
tail -20 "$LOGDIR/ms02.gg.log" | tee -a "$LOG" || true
