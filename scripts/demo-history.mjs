import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
const env=Object.fromEntries(fs.readFileSync('.env.local','utf8').split(/\r?\n/).filter(Boolean).map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)]}));
const u=JSON.parse(fs.readFileSync('private/access.json','utf8')).users[0],c=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});assert.equal((await c.auth.signInWithPassword({email:u.email,password:u.password})).error,null);const fixtures=JSON.parse(fs.readFileSync('private/fixtures.json','utf8'));
if(!fixtures.history){const s=await c.from('sessions').insert({course_id:fixtures.course,date:'2026-10-15',capacity:10}).select().single();assert.equal(s.error,null);assert.equal((await c.rpc('record_training',{sid:s.data.id,eid:1003})).error,null);fixtures.history=s.data.id;fs.writeFileSync('private/fixtures.json',JSON.stringify(fixtures,null,2));}
const count=await c.from('enrollments').select('id').eq('session_id',fixtures.history).eq('status','Suivie');assert.equal(count.data.length,1);console.log('PASS Historique de formation renseigné par les RH et persistant.');
