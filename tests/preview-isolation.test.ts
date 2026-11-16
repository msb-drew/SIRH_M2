import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isReadOnlyPreview} from '../src/lib/preview';

test('Les écritures Preview nécessitent une configuration explicite et une base distincte',()=>{
 const keys=['VERCEL_ENV','SIRH_PREVIEW_READ_ONLY','SIRH_TEST_WRITES_ENABLED','SIRH_TEST_SUPABASE_PROJECT_REF','NEXT_PUBLIC_SUPABASE_URL'];
 const saved=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
 const project='abcdefghijklmnopqrst';
 try {
  for(const key of keys)delete process.env[key];
  process.env.VERCEL_ENV='preview';
  assert.equal(isReadOnlyPreview(),true);
  process.env.SIRH_TEST_WRITES_ENABLED='true';
  process.env.SIRH_TEST_SUPABASE_PROJECT_REF=project;
  process.env.NEXT_PUBLIC_SUPABASE_URL=`https://${project}.supabase.co`;
  assert.equal(isReadOnlyPreview(),false);
  process.env.SIRH_PREVIEW_READ_ONLY='true';assert.equal(isReadOnlyPreview(),true);
  delete process.env.SIRH_PREVIEW_READ_ONLY;
  for(const url of ['https://xhazxqssmwdvpwfjhkib.supabase.co',`https://${project}.supabase.co.evil.test`,`https://user@${project}.supabase.co`,`http://${project}.supabase.co`,'']){
   process.env.NEXT_PUBLIC_SUPABASE_URL=url;assert.equal(isReadOnlyPreview(),true,url);
  }
  process.env.SIRH_TEST_SUPABASE_PROJECT_REF='xhazxqssmwdvpwfjhkib';
  process.env.NEXT_PUBLIC_SUPABASE_URL='https://xhazxqssmwdvpwfjhkib.supabase.co';
  assert.equal(isReadOnlyPreview(),true);
  process.env.VERCEL_ENV='production';assert.equal(isReadOnlyPreview(),false);
 } finally {
  for(const key of keys){if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];}
 }
});
