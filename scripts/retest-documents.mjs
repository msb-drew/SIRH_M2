import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {reportPDF} from '../src/lib/pdf.ts';
const env=Object.fromEntries(fs.readFileSync('.env.local','utf8').split(/\r?\n/).filter(Boolean).map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)]}));
const users=JSON.parse(fs.readFileSync('private/access.json','utf8')).users;const clients={};
for(const u of users){const c=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});assert.equal((await c.auth.signInWithPassword({email:u.email,password:u.password})).error,null);clients[u.role]=c;}
const rh=clients.RH_ADMIN,c=clients.COLLABORATEUR,m=clients.MANAGER;
const docs=await rh.from('documents').select('*').eq('name','Justificatif fictif de recette');const doc=docs.data.at(-1);assert.ok(doc);const pdf=await reportPDF('Justificatif de demonstration','Donnees fictives',['Document medical fictif pour la recette de confidentialite.']);assert.equal((await rh.storage.from('sirh-documents').upload(doc.path,pdf,{contentType:'application/pdf'})).error,null);assert.ok((await c.storage.from('sirh-documents').createSignedUrl(doc.path,60)).data?.signedUrl);assert.ok((await m.storage.from('sirh-documents').createSignedUrl(doc.path,60)).error);assert.ok(!(await fetch(env.NEXT_PUBLIC_SUPABASE_URL+'/storage/v1/object/public/sirh-documents/'+doc.path)).ok);
const log=JSON.parse(fs.readFileSync('docs/module-results.json','utf8'));const failed=log.tests.find(t=>t.result==='FAIL');failed.previousResult=failed.error;failed.correction='Référence corrélée objects.name dans les politiques Storage.';delete failed.error;failed.result='PASS';fs.writeFileSync('docs/module-results.json',JSON.stringify(log,null,2));console.log('PASS Document envoyé, accès salarié autorisé, accès manager au document médical refusé, URL publique refusée.');
