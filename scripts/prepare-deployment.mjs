import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split('\n').filter(name=>name.startsWith('src/')||['public/images/office-login.png','public/images/workspace-waves.svg'].includes(name)||['vercel.json','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','tsconfig.json','next-env.d.ts','next.config.ts','postcss.config.mjs'].includes(name));
if(files.some(name=>name.startsWith('private/')||name.startsWith('data/')||name.startsWith('.env')))throw new Error('Fichier exclu du déploiement');
const payload=files.map(file=>({file,data:fs.readFileSync(file).toString('base64'),encoding:'base64'}));fs.writeFileSync('private/deploy-files.json',JSON.stringify(payload));console.log(`${files.length} fichiers applicatifs préparés. Données CSV, secrets et outils d’initialisation exclus.`);
