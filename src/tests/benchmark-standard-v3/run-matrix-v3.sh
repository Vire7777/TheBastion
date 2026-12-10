#!/bin/sh
set -eu
OUT="${1:-../benchmark-standard-v3-results}"
DAYS="${2:-30}"
case "$DAYS" in 30|100|300) ;; *) echo 'days must be 30, 100 or 300' >&2; exit 2;;esac
mkdir -p "$OUT" "$OUT/logs"
node tests/benchmark-standard-v1/verify-contract.mjs
node tests/benchmark-standard-v2/verify-contract.mjs
node tests/benchmark-standard-v3/verify-contract.mjs
for WORLD in A B C D E; do
  for CAREER in $(node -e 'import("./tests/benchmark-standard-v3/profiles-v3.mjs").then(m=>console.log(m.CAREERS.map(x=>x.id).join(" ")))'); do
    for PERSONALITY in habitue a-lecoute explorateur-fidele; do
      ID="${WORLD}_${CAREER}_${PERSONALITY}"
      node tests/benchmark-standard-v3/matrix-v3.mjs --world "$WORLD" --career "$CAREER" --personality "$PERSONALITY" --days "$DAYS" \
        --out "$OUT/$ID.json" > "$OUT/logs/$ID.log" 2>&1
    done
  done
done
node tests/benchmark-standard-v3/analyze-v3.mjs "$OUT" "$DAYS"
python3 tests/benchmark-standard-v3/analyze-v3.py "$OUT"
