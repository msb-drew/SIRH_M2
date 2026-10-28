import fs from 'node:fs';
import crypto from 'node:crypto';
fs.mkdirSync('private',{recursive:true});
if(fs.existsSync('private/access.json'))throw new Error('Les accès existent déjà. Aucun mot de passe n’a été remplacé.');
const token=crypto.randomBytes(32).toString('hex');
const users=[{id:1012,email:'marie.suzanne@example.test',display_name:'Marie Suzanne',role:'RH_ADMIN'},{id:1006,email:'manager.1006@example.test',display_name:'Manager de démonstration',role:'MANAGER'},{id:1003,email:'collaborateur.1003@example.test',display_name:'Collaborateur de démonstration',role:'COLLABORATEUR'}].map(u=>({...u,password:crypto.randomBytes(20).toString('base64url')+'!8aZ'}));
fs.writeFileSync('private/access.json',JSON.stringify({users},null,2));
fs.writeFileSync('private/bootstrap-request.json',JSON.stringify({token,users}));
const digest=crypto.createHash('sha256').update(token).digest('hex');
const expires=Date.now()+3600000;
const source=`import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
const expected='${digest}';
const permitted=${JSON.stringify(users.map(({id,email,display_name})=>({id,email,display_name})))};
Deno.serve(async(req)=>{
 if(req.method!=='POST'||Date.now()>${expires}) return new Response('Closed',{status:410});
 let body;try{body=await req.json()}catch{return new Response('Bad request',{status:400})}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(body.token??''))))).map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==expected)return new Response('Forbidden',{status:403});
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const {count,error:countError}=await client.from('accounts').select('*',{count:'exact',head:true});
 if(countError)return new Response('Account check failed',{status:500});
 if(count!==0)return new Response('Already initialized',{status:409});
 const results=[];
 for(const item of permitted){
  const input=body.users?.find((u)=>u.id===item.id&&u.email===item.email);
  if(!input||typeof input.password!=='string'||input.password.length<20)return new Response('Invalid credentials',{status:400});
  const {data,error}=await client.auth.admin.createUser({email:item.email,password:input.password,email_confirm:true,user_metadata:{display_name:item.display_name}});
  if(error)return new Response(JSON.stringify({error:error.message}),{status:500});
  const {error:linkError}=await client.from('accounts').insert({user_id:data.user.id,employee_id:item.id});
  if(linkError)return new Response('Link failed',{status:500});
  await client.from('employees').update({login_email:item.email}).eq('id',item.id);
  results.push({id:item.id,user_id:data.user.id});
 }
 return Response.json({created:results});
});`;
fs.writeFileSync('private/bootstrap-edge.ts',source);
console.log('Accès générés dans private/access.json. Fonction temporaire limitée à trois comptes nommés, expiration dans une heure. Aucun secret affiché.');
