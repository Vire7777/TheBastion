import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const vendor=fs.readFileSync(path.join(root,'javascript/10-core/00a-pako.min.js'),'utf8');
const source=fs.readFileSync(path.join(root,'javascript/10-core/00b-fast-storage-codec.js'),'utf8');
function runtime({available=true}={}){
 const legacy={compressToUTF16:s=>s==null?'':'legacy:'+s,decompressFromUTF16:s=>s==null?'':s.startsWith('legacy:')?s.slice(7):null,
  compressToBase64:s=>'b64:'+s};
 const scope={window:{},setup:{SaveSystem:{}},LZString:legacy,Uint8Array,btoa,atob,String};
 vm.createContext(scope);
 if(available){vm.runInContext(vendor,scope);scope.pako=scope.window.pako;}
 vm.runInContext(source,scope);
 return {scope,legacy};
}

test('v005 faster persistent codec installs only with a working compressor',()=>{
 const {scope}=runtime();assert.equal(scope.setup.SaveSystem.FastStorageCodec.installed,true);
 assert.equal(scope.setup.SaveSystem.FastStorageCodec.install(),true);
 assert.equal(scope.LZString.compressToBase64('test'),'b64:test');
});
test('v005 codec roundtrips extended Latin, emoji, Hungarian, and huge NPC history',()=>{
 const {scope}=runtime();
 const sample=JSON.stringify({french:'élève aux Brûleurs',hungarian:'Árvíztűrő tükörfúrógép',emoji:'👩🏽‍🔧',events:Array.from({length:4000},(_,i)=>({day:i,name:`Irena-${i}`,message:'Šumár – une disparition qui reste en mémoire'}))});
 const packed=scope.LZString.compressToUTF16(sample);
 assert.ok(packed.startsWith(scope.setup.SaveSystem.FastStorageCodec.MARKER));
 assert.equal(scope.LZString.decompressFromUTF16(packed),sample);
 assert.ok(packed.length<sample.length*0.5);
});
test('old UTF16 payloads are delegated unchanged, including null/empty',()=>{
 const {scope}=runtime();
 assert.equal(scope.LZString.decompressFromUTF16('legacy:{"old":true}'),' {"old":true}'.slice(1));
 assert.equal(scope.LZString.decompressFromUTF16(null),'');
 assert.equal(scope.LZString.compressToUTF16(null),'');
});
test('corruption is rejected instead of misreading a truncated new save',()=>{
 const {scope}=runtime();const p=scope.LZString.compressToUTF16('preserve records');
 assert.equal(scope.LZString.decompressFromUTF16(p.slice(0,-8)),null);
 assert.equal(scope.LZString.decompressFromUTF16('!B5Z2!nonsense!'),null);
});
test('without pako, original SugarCube codec remains in use',()=>{
 const {scope,legacy}=runtime({available:false});
 assert.equal(scope.setup.SaveSystem.FastStorageCodec.installed,false);
 assert.equal(scope.LZString.compressToUTF16,legacy.compressToUTF16);
 assert.equal(scope.LZString.decompressFromUTF16,legacy.decompressFromUTF16);
});
test('packed UTF16 is smaller than LZ-like payload for large world data',()=>{
 const {scope}=runtime();const sample=JSON.stringify({world:Array.from({length:3500},(_,i)=>({id:i,history:'rivalité, disparition et dette au Bastion',tag:'éÁ👩'}))});
 const encoded=scope.LZString.compressToUTF16(sample);
 assert.ok(encoded.length<sample.length/3);
 assert.ok([...encoded.slice(encoded.indexOf('!')+1)].every(ch=>ch.charCodeAt(0)>0));
 assert.equal(scope.LZString.decompressFromUTF16(encoded),sample);
});
test('the new format is deterministic across successive writes',()=>{
 const {scope}=runtime();const v=JSON.stringify({nested:{a:2,b:[4,5,6]},fr:'éèâ ï'});
 const a=scope.LZString.compressToUTF16(v),b=scope.LZString.compressToUTF16(v);
 assert.equal(a,b);
 assert.equal(scope.LZString.decompressFromUTF16(a),v);
});

test('bounded packing preserves exact previous UTF16 bytes for real-size saves',()=>{
 const {scope}=runtime();
 const states=[
  '', 'a', 'é', '👩🏽‍🔧', 'Špela — 3 jours',
  JSON.stringify({people:Array.from({length:180},(_,i)=>({id:i,name:`Špela-${i}`,text:'Une disparition conserve son souvenir.'}))}),
  JSON.stringify({history:Array.from({length:14000},(_,i)=>`J${i}: un enfant disparu laisse une trace.`)})
 ];
 const beforePack=bytes=>{
  const chars=[];let buffer=0,bits=0;
  for(let i=0;i<bytes.length;i++){
   buffer=(buffer<<8)|bytes[i];bits+=8;
   while(bits>=15){bits-=15;chars.push(String.fromCharCode(((buffer>>bits)&32767)+32));buffer&=(1<<bits)-1;}
  }
  if(bits)chars.push(String.fromCharCode((buffer<<(15-bits))+32));
  return chars.join('');
 };
 for(const sample of states){
  const z=scope.pako.deflate(sample,{level:3});
  const expectedPacked=beforePack(z);
  const encoded=scope.LZString.compressToUTF16(sample);
  assert.equal(encoded.slice(encoded.indexOf('!',scope.setup.SaveSystem.FastStorageCodec.MARKER.length)+1),expectedPacked);
  assert.equal(scope.LZString.decompressFromUTF16(encoded),sample);
 }
});
