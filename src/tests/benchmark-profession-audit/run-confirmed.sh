#!/bin/sh
set -eu
DAYS="${1:-30}"
WORLD="${2:-A}"
DEV="${3:-work-and-study}"
PARALLEL="${4:-3}"
OUT="/mnt/data/bastion_professional_audit/confirmed_${WORLD}_${DAYS}_${DEV}"
mkdir -p "$OUT/logs"
cd /mnt/data/bastion_v118/src
node -e 'import("./tests/benchmark-standard-v3/profiles-v3.mjs").then(m=>console.log(m.CAREERS.flatMap(x=>["habitue","explorateur-fidele"].map(y=>x.id+" "+y)).join("\n")))' | xargs -P "$PARALLEL" -n 2 sh -c 'c="$0";p="$1";o="'$OUT'/${0}_${1}.json"; node tests/benchmark-profession-audit/progression-matrix-v2.mjs --days "'$DAYS'" --world "'$WORLD'" --career "$c" --personality "$p" --development "'$DEV'" --social-every 7 --out "$o" > "'$OUT'/logs/${c}_${p}.log" 2>&1; rc=$?; if [ "$rc" -ne 0 ]; then echo "ERROR $c $p $rc"; else echo "OK $c $p"; fi'
node -e 'const fs=require("fs");let a=fs.readdirSync("'$OUT'").filter(x=>x.endsWith(".json")),b=a.map(x=>JSON.parse(fs.readFileSync("'$OUT'/"+x)));console.log("RESULT",a.length,"errors",b.filter(x=>x.errors.length).map(x=>x.career+"/"+x.personality));'
