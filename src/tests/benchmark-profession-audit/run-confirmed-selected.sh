#!/bin/sh
set -eu
OUT="/mnt/data/bastion_professional_audit/confirmed_A_100_selected_work-and-study"
mkdir -p "$OUT/logs"
cd /mnt/data/bastion_v118/src
printf 'forgeron habitue\nforgeron explorateur-fidele\nreparateur habitue\nreparateur explorateur-fidele\ncuisinier habitue\ncuisinier explorateur-fidele\nsoignant habitue\nsoignant explorateur-fidele\n' | xargs -P 2 -n 2 sh -c 'c="$0";p="$1";o="'$OUT'/${0}_${1}.json";node tests/benchmark-profession-audit/progression-matrix-v2.mjs --days 100 --world A --career "$c" --personality "$p" --development work-and-study --social-every 7 --out "$o" > "'$OUT'/logs/${c}_${p}.log" 2>&1;rc=$?; if [ "$rc" -ne 0 ];then echo "ERROR $c $p $rc";else echo "OK $c $p";fi'
node -e 'const fs=require("fs");let a=fs.readdirSync("'$OUT'").filter(x=>x.endsWith(".json")),b=a.map(x=>JSON.parse(fs.readFileSync("'$OUT'/"+x)));console.log("RESULT",a.length,"errors",b.filter(x=>x.errors.length).map(x=>x.career+"/"+x.personality));'
