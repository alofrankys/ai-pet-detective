#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../.."
case "${1:-}" in
  490M) alias=visionpsy2-490m; port=18904 ;;
  850M) alias=visionpsy2-850m; port=18902 ;;
  *) echo "Usage: bash benchmarks/single-frame/serve.sh 490M|850M [port]" >&2; exit 2 ;;
esac
port=${2:-$port}
runtime=${LLAMA_SERVER:-llama-server}
"$runtime" --version 2>&1 | grep -Eq '11938.*19cce6919' || {
  echo "Expected llama.cpp b11938, commit 19cce6919" >&2
  exit 1
}

weights="VisionPsy2-$1-q4_k_m-imat.gguf"
projector="mmproj-VisionPsy2-$1-q8.gguf"
exec "$runtime" --host 127.0.0.1 --port "$port" --alias "$alias" \
  -m "models/$weights" --mmproj "models/$projector" \
  -c 8192 --device none --no-mmproj-offload --no-op-offload --no-kv-offload --fit off -ngl 0 \
  --jinja --parallel 1 --image-min-tokens 64 --image-max-tokens 16384 \
  --chat-template-kwargs '{"enable_thinking":false}'
