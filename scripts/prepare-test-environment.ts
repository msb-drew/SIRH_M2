// Offline preparation only: this script never connects to a database or creates users.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {decodeCSV,inspectCSV} from '../src/lib/import';

const productionProject='xhazxqssmwdvpwfjhkib';
const source='data/collaborateurs.csv';
if(!fs.existsSync(source))throw new Error('CSV pédagogique absent : aucune donnée préparée.');
const bytes=fs.readFileSync(source),parsed=inspectCSV(decodeCSV(bytes).text);
if(parsed.errors.length)throw new Error(parsed.errors.join('\n'));
const destination='private/test-environment';fs.mkdirSync(destination,{recursive:true});
const migrationNames=fs.readdirSync('supabase/migrations').filter(name=>name.endsWith('.sql')).sort();
const migrations=migrationNames.map(name=>{
 const data=fs.readFileSync(path.join('supabase/migrations',name));
 fs.writeFileSync(path.join(destination,name),data);
 return {name,sha256:createHash('sha256').update(data).digest('hex')};
});
const payload=JSON.stringify(parsed.rows).replaceAll("'","''");
const seed=`-- ONLY FOR A NEW, EMPTY TEST PROJECT. NEVER APPLY TO PRODUCTION.\nbegin;\nset constraints all deferred;\ndo $$ begin if exists(select 1 from public.employees) or exists(select 1 from public.accounts) then raise exception 'Projet non vide : import refusé';end if;end $$;\ninsert into public.employees(id,nom,prenom,email,login_email,service,poste,contrat,manager_id,role,details,cp_initial,rtt_initial) select (x->>'id')::integer,x->>'nom',x->>'prenom',x->>'email',x->>'login_email',x->>'service',x->>'poste',x->>'contrat',(x->>'manager_id')::integer,(x->>'role')::public.app_role,x->'details',(x->>'cp_initial')::numeric,(x->>'rtt_initial')::numeric from jsonb_array_elements('${payload}'::jsonb) x;\ncommit;\n`;
fs.writeFileSync(path.join(destination,'seed.sql'),seed);
const roles=[{role:'RH_ADMIN',employee_id:1012,email:'rh.tests@example.test'},{role:'MANAGER',employee_id:1006,email:'manager.tests@example.test'},{role:'COLLABORATEUR',employee_id:1003,email:'collaborateur.tests@example.test'}];
for(const account of roles){const employee=parsed.rows.find(row=>row.id===account.employee_id);if(employee?.role!==account.role)throw new Error('Rôle CSV incompatible avec le compte prévu.');}
if(parsed.rows.find(row=>row.id===1003)?.manager_id!==1006)throw new Error('Le collaborateur prévu doit appartenir à l’équipe du manager.');
fs.writeFileSync(path.join(destination,'manifest.json'),JSON.stringify({status:'PREPARED_NOT_APPLIED',productionProjectForbidden:productionProject,branch:execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceSha256:createHash('sha256').update(bytes).digest('hex'),employees:parsed.rows.length,migrations,accountsPlanned:roles,accountsCreated:false},null,2));
console.log(`${parsed.rows.length} collaborateurs fictifs et ${migrations.length} migrations préparés hors ligne. Aucun projet ni compte créé. Aucun secret généré.`);
