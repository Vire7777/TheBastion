import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const housing=fs.readFileSync(path.join(root,'passages/50-housing/20-home.twee'),'utf8');
const residence=fs.readFileSync(path.join(root,'passages/52-upper-district/00-upper-district.twee'),'utf8');
const venues=fs.readFileSync(path.join(root,'javascript/82-upper-district/55-underworld-venues.js'),'utf8');
const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8'));

assert.match(housing, /<div class="passage-actions">\s*<<if _home\.canTalk>>/);
const page=residence.split(':: BastionBossResidence [nobr]')[1];
assert(page,'Boss residence passage exists');
assert.match(page,/<<bossresidencepanel>>\s*<div class="passage-actions">\s*<<i18nlink "council\.home\.leaveUpper" "BastionUpperDistrict">>\s*<\/div>/);
assert.doesNotMatch(venues,/V\.createResidenceGroup\(panel, setup\.t\("boss035\.leave"/);
assert.doesNotMatch(venues,/setup\.DistrictUI\.addButton\(leave\.actions/);
assert.match(venues,/V\.createResidenceGroup\(panel, setup\.t\("boss035\.talk"/);
assert.match(venues,/V\.createResidenceGroup\(panel, setup\.t\("boss035\.politics"/);
assert.match(venues,/V\.createResidenceGroup\(panel, setup\.t\("boss035\.report"/);
assert.equal(version.version,version.gameVersion);
assert(/^0\.3\.\d+$/.test(version.version) && Number(version.version.split('.')[2])>=12);
for(const [language,file] of Object.entries({
  fr:'01-council-house-texts-fr.js',
  en:'00-council-house-texts-en.js',
  es:'02-council-house-texts-es.js',
  hu:'03-council-house-texts-hu.js'
})){
  const copy=fs.readFileSync(path.join(root,'javascript/83-council-house',file),'utf8');
  assert(copy.includes('"council.home.leaveUpper"'), `${language}: translated return link`);
}
console.log('PASS residence exit link: same passage-actions layout as housing; no extra action panel; existing panels and four translated return labels preserved');
