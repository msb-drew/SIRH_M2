// À lancer explicitement après les essais, jamais pendant un build Vercel.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
const project='edlhjlnxtmagrsogoppa';
if(process.argv[2]!==`--confirm=${project}`)throw new Error('Réinitialisation non exécutée : confirmation explicite du seul projet de démonstration requise.');
if(process.env.VERCEL)throw new Error('Exécution locale uniquement.');
const key=process.env.SUPABASE_DEMO_ADMIN_KEY;
if(!key)throw new Error('Définissez temporairement SUPABASE_DEMO_ADMIN_KEY dans votre terminal privé. Ne la placez ni dans Git ni dans la conversation.');
const connection=JSON.parse(fs.readFileSync('private/v3-connection.json','utf8'));
if(connection.project!==project||connection.url!==`https://${project}.supabase.co`)throw new Error('Environnement de démonstration inattendu.');
const accounts=JSON.parse(fs.readFileSync('private/v3-demo/accounts.json','utf8'));
if(accounts.length!==1000||accounts.some(a=>a.email!==`v3.${a.id}@example.test`))throw new Error('Jeu de comptes inattendu.');
const client=createClient(connection.url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const users=[];
for(let page=1;;page++){
 const r=await client.auth.admin.listUsers({page,perPage:1000});if(r.error)throw new Error('Lecture administrative impossible.');users.push(...r.data.users);if(r.data.users.length<1000)break;
}
const byEmail=new Map(users.map(u=>[u.email,u.id]));
if(accounts.some(a=>!byEmail.has(a.email)))throw new Error('Compte manquant : aucune modification effectuée.');
fs.mkdirSync('private/v3-demo/password-backups',{recursive:true});
fs.copyFileSync('private/COMPTES_TEST_SIRH.csv',`private/v3-demo/password-backups/avant-${Date.now()}.csv`);
const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
function checkpoint(){
 fs.writeFileSync('private/v3-demo/accounts.json',JSON.stringify(accounts,null,2));
 fs.writeFileSync('private/COMPTES_TEST_SIRH.csv','\uFEFF'+[['ID','Nom','Prénom','Identifiant','Mot de passe temporaire','Rôle','Service','Manager','Statut'],...accounts.map(a=>[a.id,a.nom,a.prenom,a.email,a.password,a.role==='COLLABORATEUR'?a.role:a.role+'|COLLABORATEUR',a.service,a.manager,a.status])].map(r=>r.map(cell).join(';')).join('\r\n'));
}
let count=0;
for(const a of accounts){
 const password=crypto.randomBytes(30).toString('base64url')+'aA1!';
 const r=await client.auth.admin.updateUserById(byEmail.get(a.email),{password});
 if(r.error){checkpoint();throw new Error(`Arrêt après ${count} comptes : seules les lignes déjà traitées ont été actualisées dans le CSV privé.`);}
 a.password=password;a.status='Réinitialisé — connexion à revérifier';checkpoint();count++;
}
console.log(`${count} mots de passe individuels renouvelés. CSV privé actualisé. Retirez la variable d’environnement administrative du terminal.`);
