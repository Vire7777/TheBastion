#!/bin/sh
set -eu
# Run from the game's src directory. All outputs go to a chosen separate folder.
OUT="${1:-../benchmark-standard-v1-results}"
mkdir -p "$OUT/social" "$OUT/survival" "$OUT/logs"
node tests/benchmark-standard-v1/verify-contract.mjs
for WORLD in A B C D E; do
  for PROFILE in habitue explorateur-fidele; do
    node tests/benchmark-standard-v1/social-100d-v1.mjs --world "$WORLD" --profile "$PROFILE" --days 100 \
      --out "$OUT/social/${WORLD}_${PROFILE}.json" > "$OUT/logs/social_${WORLD}_${PROFILE}.log" 2>&1
  done
done
# Survival campaigns are independent of the social-only reference.
for WORLD in A B C D E; do
  for PROFILE in habitue explorateur-fidele; do
    node tests/benchmark-standard-v1/survival-300d-v1.mjs --days 100 --difficulty medium \
      --profile newcomer --social-style "$PROFILE" --world "$WORLD" --paid-travel --flush-critical \
      --out "$OUT/survival/${WORLD}_${PROFILE}.json" > "$OUT/logs/survival_${WORLD}_${PROFILE}.log" 2>&1
  done
done

# Refuse to certify incomplete output or unobserved death/expulsion state.
python3 tests/benchmark-standard-v1/analyze-results-v1.py "$OUT"
