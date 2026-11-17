import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {decodeCSV,inspectCSV} from '../src/lib/import';import type {Employee} from '../src/lib/types';
const dir='private/v3-demo';fs.mkdirSync(dir,{recursive:true});
const parsed=inspectCSV(decodeCSV(fs.readFileSync('data/collaborateurs.csv')).text);if(parsed.errors.length)throw new Error(parsed.errors.join('\n'));
const employees=[...parsed.rows];const first=['Lina','Noé','Élise','Nolan','Maya','Adam','Zoé','Sami','Lou','Milo','Anna','Ilan','Jade','Léo','Inès','Naël','Rose','Eden','Alma','Yanis','Nina','Paul','Léna','Oscar','Clara','Amir','Iris','Hugo','Sara','Émile'];
const last=['Morel','Garnier','Roux','Faure','Robin','Arnaud','Perrin','Colin','Picard','Caron','Dupuis','Marchal','Aubert','Renard','Lemoine','Noël','Leclerc','Vidal','Renaud','Chevalier','Roy','Blanc','Giraud','Pons','Rey','Lucas','Boyer','Henry','Cousin','Guérin'];
const services=[...new Set(parsed.rows.map(e=>e.service))].sort();
for(let i=0;i<900;i++){
 const id=2001+i,group=Math.floor(i/25),isManager=i%25===0,service=services[group%services.length],birthYear=1968+(i%36),hireYear=Math.max(birthYear+21,2010+(i%15));
 const source=parsed.rows.find(e=>e.service===service)||parsed.rows[0];const manager=isManager?(parsed.rows.find(e=>e.service===service&&e.role==='RH_ADMIN')?.id||parsed.rows.find(e=>e.service===service&&e.role==='MANAGER')?.id||null):2001+group*25;
 employees.push({id,nom:last[Math.floor(i/30)],prenom:first[i%30],email:`demo.${id}@example.test`,login_email:`v3.${id}@example.test`,service,poste:isManager?'Responsable '+service:source.poste,contrat:i%10===0?'CDD':'CDI',manager_id:manager,role:isManager?'MANAGER':'COLLABORATEUR',cp_initial:25,rtt_initial:10,schedule:[1,2,3,4,5],details:{...source.details,id_collaborateur:String(id),nom:last[Math.floor(i/30)],prenom:first[i%30],email:`demo.${id}@example.test`,date_naissance:`${birthYear}-03-15`,date_embauche:`${hireYear}-04-01`,type_contrat:i%10===0?'CDD':'CDI',date_fin_contrat:i%10===0?'2027-12-31':'',id_manager:manager?String(manager):'',profil_acces:isManager?'MANAGER':'COLLABORATEUR',salaire_brut_mensuel:isManager?'4200':String(2400+(i%20)*70),solde_cp:'25',solde_rtt:'10'}} as Employee);
}
if(employees.length!==1000||new Set(employees.map(e=>e.id)).size!==1000)throw new Error('Population incohérente');
fs.writeFileSync(path.join(dir,'employees.json'),JSON.stringify(employees));
const quote=(v:unknown)=>"'"+JSON.stringify(v).replaceAll("'","''")+"'::jsonb";
const sql=`begin; set constraints all deferred; do $$begin if exists(select 1 from public.employees) then raise exception 'Base non vide : seed V3 refusé';end if;end $$; insert into public.employees(id,nom,prenom,email,login_email,service,poste,contrat,manager_id,role,details,cp_initial,rtt_initial,schedule) select (x->>'id')::integer,x->>'nom',x->>'prenom',x->>'email','v3.'||(x->>'id')||'@example.test',x->>'service',x->>'poste',x->>'contrat',(x->>'manager_id')::integer,(x->>'role')::public.app_role,x->'details',(x->>'cp_initial')::numeric,(x->>'rtt_initial')::numeric,array[1,2,3,4,5] from jsonb_array_elements(${quote(employees)}) x;commit;`;
fs.writeFileSync(path.join(dir,'seed-employees.sql'),sql);
const credentialsPath=path.join(dir,'accounts.json');
if(!fs.existsSync(credentialsPath))fs.writeFileSync(credentialsPath,JSON.stringify(employees.map(e=>({id:e.id,nom:e.nom,prenom:e.prenom,email:`v3.${e.id}@example.test`,password:crypto.randomBytes(24).toString('base64url')+'!8aZ',role:e.role,service:e.service,manager:e.manager_id,status:'À créer'})),null,2));
const accounts=JSON.parse(fs.readFileSync(credentialsPath,'utf8'));if(accounts.length!==1000||new Set(accounts.map((a:any)=>a.password)).size!==1000)throw new Error('Comptes temporaires incohérents');
const cell=(v:unknown)=>'"'+String(v??'').replaceAll('"','""')+'"';
fs.writeFileSync('private/COMPTES_TEST_SIRH.csv','\uFEFF'+[['ID','Nom','Prénom','Identifiant','Mot de passe temporaire','Rôle','Service','Manager','Statut'],...accounts.map((a:any)=>[a.id,a.nom,a.prenom,a.email,a.password,a.role,a.service,a.manager,a.status])].map(row=>row.map(cell).join(';')).join('\r\n'));
const tokenPath=path.join(dir,'provision-token.json');if(!fs.existsSync(tokenPath))fs.writeFileSync(tokenPath,JSON.stringify({token:crypto.randomBytes(32).toString('hex'),expires:Date.now()+3600000}));
const token=JSON.parse(fs.readFileSync(tokenPath,'utf8'));const hash=crypto.createHash('sha256').update(token.token).digest('hex');
const functionDir='private/v3-provision/supabase/functions/sirh-v3-accounts';fs.mkdirSync(functionDir,{recursive:true});
fs.writeFileSync(path.join(functionDir,'index.ts'),`import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
const digest='${hash}',expires=${token.expires};
Deno.serve(async(req)=>{
 if(req.method!=='POST'||Date.now()>expires||Deno.env.get('SUPABASE_URL')!=='https://edlhjlnxtmagrsogoppa.supabase.co')return new Response('Closed',{status:410});
 let body;try{body=await req.json()}catch{return new Response('Bad request',{status:400})}
 const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(body.token??''))))).map(x=>x.toString(16).padStart(2,'0')).join('');
 if(actual!==digest)return new Response('Forbidden',{status:403});
 if(!Array.isArray(body.users)||body.users.length>20)return new Response('Invalid batch',{status:400});
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);const results=[];
 for(const input of body.users){
  const id=Number(input.id);const {data:e}=await client.from('employees').select('id,role,nom,prenom').eq('id',id).single();
  if(!e||input.email!=='v3.'+id+'@example.test'||typeof input.password!=='string'||input.password.length<28)return new Response('Invalid test account',{status:400});
  const {data:linked}=await client.from('accounts').select('user_id').eq('employee_id',id).maybeSingle();if(linked){results.push({id,status:'Exists'});continue;}
  const {data,error}=await client.auth.admin.createUser({email:input.email,password:input.password,email_confirm:true,user_metadata:{display_name:id===1012?'MARIE-SUZANNE BOKASSA':e.prenom+' '+e.nom,demo_v3:true}});
  if(error){results.push({id,status:'Error',error:error.message});continue;}
  const {error:linkError}=await client.from('accounts').insert({user_id:data.user.id,employee_id:id});if(linkError){results.push({id,status:'Error',error:linkError.message});continue;}
  const roles=e.role==='COLLABORATEUR'?['COLLABORATEUR']:[e.role,'COLLABORATEUR'];
  const {error:roleError}=await client.from('user_roles').insert(roles.map(role=>({user_id:data.user.id,role})));if(roleError){results.push({id,status:'Error',error:roleError.message});continue;}
  results.push({id,status:'Created'});
 }
 return Response.json({results});
});`);
console.log('Population isolée préparée : 100 sources + 900 supplémentaires. 1 000 mots de passe distincts conservés dans private/, aucun affiché. Les comptes sont encore À créer.');
