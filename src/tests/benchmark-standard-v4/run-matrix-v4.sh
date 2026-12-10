#!/bin/sh
set -eu
OUT="${1:-../benchmark-standard-v4-results}"
DAYS="${2:-30}"
case "$DAYS" in 30|100|300) ;; *) echo 'days must be 30, 100 or 300' >&2; exit 2;;esac
mkdir -p "$OUT" "$OUT/logs"
for V in v1 v2 v3 v4; do node "tests/benchmark-standard-$V/verify-contract.mjs"; done
for WORLD in A B C D E; do
 for CAREER in $(node -e 'import("./tests/benchmark-standard-v3/profiles-v3.mjs").then(m=>console.log(m.CAREERS.map(x=>x.id).join(" ")))'); do
  for PERSONALITY in habitue a-lecoute explorateur-fidele; do
   ID="${WORLD}_${CAREER}_${PERSONALITY}"
   node tests/benchmark-standard-v4/matrix-v4.mjs --world "$WORLD" --career "$CAREER" --personality "$PERSONALITY" --days "$DAYS" --out "$OUT/$ID.json" > "$OUT/logs/$ID.log" 2>&1
  done
 done
done
python3 tests/benchmark-standard-v4/analyze-v4.py "$OUT"
