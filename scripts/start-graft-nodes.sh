#!/usr/bin/env bash
# Host micro-service-01 (21380) and micro-service-02 (21390) as separate Graftcode nodes (nodejs).
# Each node loads that service graft facade wrapping original RabbitMQService in ITS OWN process.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGDIR="${LOGDIR:-/tmp/gg-logs-thejams-rabbitmq}"
mkdir -p "$LOGDIR"
export PATH="${HOME}/.local/bin:/home/box/.local/bin:${PATH}"
echo ROOT="$ROOT"

kill_port() {
  local port="$1"
  local pids
  pids="$(ss -tlnp 2>/dev/null | awk -v p=":$port" '$4 ~ p {print}' | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u || true)"
  if [ -n "$pids" ]; then
    echo "killing leftover on port $port: $pids"
    kill -9 $pids 2>/dev/null || true
  fi
}

pkill -f "gg --runtime nodejs" 2>/dev/null || true
kill_port 21380
kill_port 21381
kill_port 21390
kill_port 21391
sleep 1

: > "$LOGDIR/ms01.gg.log"
: > "$LOGDIR/ms02.gg.log"

RT=nodejs
# Start ms01 first so Binaries extract completes before ms02 (avoid race on .graftcode/).
nohup gg --runtime "$RT" \
  --modules "$ROOT/micro-service-01/graft/package.json" \
  --types MicroService01Facade \
  --port 21380 --httpPort 21381 \
  --GV=0 --GMA=0 --GSMU=0 \
  > "$LOGDIR/ms01.gg.log" 2>&1 &
echo "ms01 gg pid=$!"

wait_ws() {
  local log="$1"; local label="$2"; local i
  for i in $(seq 1 90); do
    if grep -a -q "Websocket server is available" "$log" 2>/dev/null; then
      echo "$label ready"
      grep -a "Websocket server is available\|Type enabled\|GUID:" "$log" | tail -8
      return 0
    fi
    if grep -a -q "Error initializing" "$log" 2>/dev/null; then
      echo "$label failed to initialize" >&2
      tail -50 "$log" >&2
      return 1
    fi
    sleep 1
  done
  echo "$label did not become ready" >&2
  tail -50 "$log" >&2
  return 1
}

wait_ws "$LOGDIR/ms01.gg.log" ms01

nohup gg --runtime "$RT" \
  --modules "$ROOT/micro-service-02/graft/package.json" \
  --types MicroService02Facade \
  --port 21390 --httpPort 21391 \
  --GV=0 --GMA=0 --GSMU=0 \
  --doNotExtractBinaries \
  > "$LOGDIR/ms02.gg.log" 2>&1 &
echo "ms02 gg pid=$!"

wait_ws "$LOGDIR/ms02.gg.log" ms02
echo "both graft nodes up (ms01=:21380 ms02=:21390)"
