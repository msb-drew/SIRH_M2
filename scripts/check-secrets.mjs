import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const files=[...new Set(execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean))];
const passwords=[];
if(fs.existsSync('private/access.json'))passwords.push(...JSON.parse(fs.readFileSync('private/access.json','utf8')).users.map(u=>u.password));
if(fs.existsSync('private/v3-demo/accounts.json'))passwords.push(...JSON.parse(fs.readFileSync('private/v3-demo/accounts.json','utf8')).map(u=>u.password));
for(const file of files){
 if(file.startsWith('private/')||file.startsWith('.env')&&!file.endsWith('.example')||file.endsWith('COMPTES_TEST_SIRH.csv'))throw new Error('Fichier privé proposé à Git : '+file);
 if(!fs.existsSync(file))continue;
 const s=fs.readFileSync(file,'utf8');
 if(passwords.some(p=>p&&s.includes(p))||/sb_secret_[a-zA-Z0-9_-]+|ghp_[a-zA-Z0-9]{30,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(s))throw new Error('Secret potentiel dans '+file);
 for(const jwt of s.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g)||[]){try{if(JSON.parse(Buffer.from(jwt.split('.')[1],'base64url').toString()).role==='service_role')throw new Error('Clé administrative dans '+file);}catch(e){if(e.message.startsWith('Clé administrative'))throw e;}}
}
console.log(`${files.length} fichiers suivis ou nouveaux contrôlés, comparés aux mots de passe locaux : aucun secret repéré.`);
