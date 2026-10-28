import fs from 'node:fs';
import { inspectCSV,decodeCSV } from '../src/lib/import';
const result=inspectCSV(decodeCSV(fs.readFileSync('data/collaborateurs.csv')).text);
if(result.errors.length)throw new Error(result.errors.join('\n'));
const payload=JSON.stringify(result.rows).replaceAll("'","''");
fs.writeFileSync('private/seed.sql',`begin; set constraints all deferred; insert into public.employees(id,nom,prenom,email,login_email,service,poste,contrat,manager_id,role,details,cp_initial,rtt_initial) select (x->>'id')::integer,x->>'nom',x->>'prenom',x->>'email',x->>'login_email',x->>'service',x->>'poste',x->>'contrat',(x->>'manager_id')::integer,(x->>'role')::public.app_role,x->'details',(x->>'cp_initial')::numeric,(x->>'rtt_initial')::numeric from jsonb_array_elements('${payload}'::jsonb) x on conflict(id) do nothing; commit; select count(*) from public.employees;`);
console.log(`${result.rows.length} collaborateurs préparés, sources inchangées.`);
