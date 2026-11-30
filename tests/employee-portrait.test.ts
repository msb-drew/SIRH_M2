import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import {employeePortrait} from '../src/lib/employee-portrait';
test('Les 1 005 dossiers disposent chacun d’un fichier distinct vérifié, sans recadrages dupliqués',()=>{
 const ids=[...Array.from({length:100},(_,i)=>1001+i),...Array.from({length:900},(_,i)=>2001+i),99001,99002,99003,99004,99901],manifest=JSON.parse(fs.readFileSync('docs/dernier-prompt-final/portraits-manifest.json','utf8')),by=new Map(manifest.items.map((r:{path:string})=>[r.path,r]));
 const paths=ids.map(employeePortrait);assert.equal(new Set(paths).size,1005);assert.equal(manifest.items.length,1005);assert.equal(new Set(manifest.items.map((r:{sourceSha256:string})=>r.sourceSha256)).size,1005);assert.equal(new Set(manifest.items.map((r:{sha256:string})=>r.sha256)).size,1005);
 for(const path of paths){assert.ok(path);const record=by.get(path) as {sha256:string;bytes:number;width:number;height:number};assert.ok(record);const bytes=fs.readFileSync('public'+path);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),record.sha256);assert.ok(bytes.length<60000);assert.equal(record.width,256);assert.equal(record.height,256)}
 assert.equal(employeePortrait(999999),null);assert.equal(employeePortrait(1001.1),null);
});
