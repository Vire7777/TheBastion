#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { versionAtLeast as atLeast, versionBetween as between } from "./version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);
const root=path.resolve(import.meta.dirname,"..");
const doc=JSON.parse(fs.readFileSync(path.join(root,"reference/bestiary/bestiaire-expeditions-reference.json"),"utf8"));
const base=fs.readFileSync(path.join(root,"javascript/85-expedition-yard/72-expedition-world.js"),"utf8");
const story=fs.readFileSync(path.join(root,"javascript/85-expedition-yard/71-expedition-lab-scenes.js"),"utf8");
const css=fs.readFileSync(path.join(root,"styles/85-expedition-yard/72-expedition-world.css"),"utf8");
const assetManifest=JSON.parse(fs.readFileSync(path.join(root,"build/assets-manifest.json"),"utf8"));
const required=[...doc.canon_profiles,...doc.haven_profiles_original_records];
for(const profile of required){
    assert.ok(base.includes(profile.id+":"),"Missing creature in encounter registry: "+profile.id);
    assert.ok(story.includes('"'+profile.id+'"'),"Missing literary scene: "+profile.id);
}
for(const scene of ["forest-sparse","forest-dense","forest-very-dense","ruins","mountains","lake"]){
    const file="backgrounds/convoy/"+scene+".webp";
    assert.ok(assetManifest.assets.some(x=>x.path===file&&x.required===true));
    assert.ok(fs.statSync(path.join(root,"assets",file)).size>1000);
    assert.ok(css.includes('assets/'+file));
}
assert.ok(base.includes('W.range=()=>Math.max(1,Math.min(5'));
assert.ok(base.includes('tile.exhausted=true'));
assert.ok(base.includes('r.truckKey=truck.key'));
assert.ok(base.includes('HABITATS'));
assert.ok(base.includes('const target=lo+Math.floor'));
assert.ok(versionAtLeast("0.3.51",JSON.parse(fs.readFileSync(path.join(root,"version.json"),"utf8")).version));
console.log("PASS v0.3.51: 15 documented species, 6 scenery assets, terrain ecology, Navigation radius, one-time harvest, truck origin");
