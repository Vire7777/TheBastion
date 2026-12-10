#!/bin/sh
set -eu
OUT="${1:-../benchmark-standard-v6-results}"
DAYS="${2:-100}"
DEV="${3:-work-and-study}"
mkdir -p "$OUT" "$OUT/logs"
node tests/benchmark-standard-v6/verify-contract.mjs
for WORLD in A B C D E; do
 for CAREER in $(node -e 'import("./tests/benchmark-standard-v3/profiles-v3.mjs").then(m=>console.log(m.CAREERS.map(x=>x.id).join(" ")))'); do
  for PERSONALITY in habitue explorateur-fidele; do
   ID="${WORLD}_${CAREER}_${PERSONALITY}_${DEV}"
   node tests/benchmark-standard-v6/matrix-v6.mjs --world "$WORLD" --career "$CAREER" --personality "$PERSONALITY" --days "$DAYS" --development "$DEV" --out "$OUT/$ID.json" > "$OUT/logs/$ID.log" 2>&1
  done
 done
done
node -e 'const fs=require("fs");const f=fs.readdirSync(process.argv[1]).filter(x=>x.endsWith(".json"));if(f.length!==260)process.exit(2);for(const file of f){const a=JSON.parse(fs.readFileSync(process.argv[1]+"/"+file));if(a.errors.length||a.dayReached!==Number(process.argv[2]))throw Error(file)}console.log("V6 VERIFIED "+f.length+" successful cells")' "$OUT" "$DAYS"
