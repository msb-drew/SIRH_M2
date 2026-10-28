import fs from 'node:fs';
const env=Object.fromEntries(fs.readFileSync('.env.local','utf8').split(/\r?\n/).filter(Boolean).map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1)]}));
const legacy=JSON.parse(fs.readFileSync('private/public-connection.json','utf8')).anon;
const response=await fetch(env.NEXT_PUBLIC_SUPABASE_URL+'/functions/v1/sirh-initialize-demo',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+legacy,'apikey':legacy},body:fs.readFileSync('private/bootstrap-request.json','utf8')});
const text=await response.text();if(!response.ok)throw new Error(`Initialisation : HTTP ${response.status} ${text}`);
fs.writeFileSync('private/bootstrap-result.json',text);console.log('Création des trois comptes terminée, résultat conservé localement.');
