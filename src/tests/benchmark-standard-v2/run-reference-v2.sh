#!/bin/sh
set -eu
OUT="${1:-../benchmark-standard-v2-results}"
DAYS="${2:-100}"
case "$DAYS" in 30|100|300) ;; *) echo 'days must be 30, 100 or 300' >&2;exit 2;;esac
mkdir -p "$OUT/social" "$OUT/logs"
node tests/benchmark-standard-v1/verify-contract.mjs
node tests/benchmark-standard-v2/verify-contract.mjs
for WORLD in A B C D E; do
  for PROFILE in habitue explorateur-fidele a-lecoute artiste mafieux politique; do
    node tests/benchmark-standard-v2/social-100d-v2.mjs --world "$WORLD" --profile "$PROFILE" --days "$DAYS" \
      --out "$OUT/social/${WORLD}_${PROFILE}.json" > "$OUT/logs/${WORLD}_${PROFILE}.log" 2>&1
  done
done
python3 tests/benchmark-standard-v2/analyze-v2.py "$OUT" --expected-days "$DAYS"
