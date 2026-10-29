import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n');const passwords=JSON.parse(fs.readFileSync('private/access.json','utf8')).users.map(u=>u.password);
for(const file of files){if(file.startsWith('private/')||file==='.env.local')throw new Error('Fichier privé suivi par Git : '+file);const s=fs.readFileSync(file,'utf8');if(passwords.some(p=>s.includes(p))||/sb_secret_[a-zA-Z0-9_-]+|ghp_[a-zA-Z0-9]{30,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(s))throw new Error('Secret potentiel dans '+file);}
console.log(`${files.length} fichiers suivis contrôlés : aucun mot de passe généré ni clé privée repéré.`);
