#!/bin/sh
set -eu
BASE=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
DEST=${1:-/mnt/data/SOUPIR_BENCHMARK_V8_DATA}
mkdir -p "$DEST/results" "$DEST/logs"
cd "$BASE"
node --input-type=module -e "import {CAREERS,WORLD_SEEDS} from './tests/benchmark-standard-v3/profiles-v3.mjs'; for(const w of WORLD_SEEDS)for(const c of CAREERS) console.log([w,c.id].join(' '));" > "$DEST/jobs.txt"
while read -r world career; do printf '%s\n' "$world $career"; done < "$DEST/jobs.txt" | xargs -P 4 -n 2 sh -c '
 world=$0; career=$1
 started=$(date +%s)
 if timeout 210 node tests/benchmark-profession-v8/run.mjs --career "$career" --world "$world" --days 100 --housing shared --mode career-economy --out "'"$DEST"'/results/${world}__${career}.json" >"'"$DEST"'/logs/${world}__${career}.stdout" 2>"'"$DEST"'/logs/${world}__${career}.stderr"; then
  echo "OK $world $career $(($(date +%s)-started))" >> "'"$DEST"'/done.log"
 else
  echo "FAILED $world $career $(($(date +%s)-started))" >> "'"$DEST"'/done.log"
 fi
'
echo 'MATRIX_DONE' >> "$DEST/done.log"
