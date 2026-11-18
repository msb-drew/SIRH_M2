// PROPOSED ONLY. Deploy after the precise invitation approval, to the demo project only.
import {createClient} from 'npm:@supabase/supabase-js@2.80.0';
const expected='https://edlhjlnxtmagrsogoppa.supabase.co';
Deno.serve(async(req:Request)=>{
 if(req.method!=='POST')return new Response('Method not allowed',{status:405});
 if(Deno.env.get('SUPABASE_URL')!==expected)return new Response('Demo only',{status:403});
 const authorization=req.headers.get('Authorization');if(!authorization?.startsWith('Bearer '))return new Response('Unauthorized',{status:401});
 const scoped=createClient(expected,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await scoped.auth.getUser();if(error||!user)return new Response('Unauthorized',{status:401});
 const profile=await scoped.rpc('my_role');if(profile.error||profile.data!=='RH_ADMIN')return new Response('Forbidden',{status:403});
 let body:{employee_id?:number;demo?:boolean};try{body=await req.json()}catch{return new Response('Invalid request',{status:400})}
 if(!Number.isSafeInteger(body.employee_id)||!body.employee_id||body.employee_id<=0||body.demo)return new Response('Invalid employee',{status:400});
 // Read through the caller's RLS before using the admin client. Never invite an arbitrary address.
 const [person,origin,account]=await Promise.all([scoped.from('employees').select('id,nom,prenom,login_email,role').eq('id',body.employee_id).single(),scoped.from('actif_people_origins').select('source').eq('employee_id',body.employee_id).single(),scoped.from('accounts').select('user_id').eq('employee_id',body.employee_id)]);
 if(person.error||origin.error||account.error||origin.data?.source!=='Manuel'||account.data?.length||!person.data.login_email.endsWith('@example.test'))return new Response('Dossier manuel de test sans compte requis',{status:409});
 const admin=createClient(expected,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
 const invited=await admin.auth.admin.generateLink({type:'invite',email:person.data.login_email,options:{data:{display_name:person.data.prenom+' '+person.data.nom,noria_invitation_for:String(person.data.id),noria_invitation_by:user.id}}});
 if(invited.error||!invited.data.user||!invited.data.properties?.hashed_token)return new Response('Invitation non créée. Un compte peut déjà exister pour cette adresse.',{status:409});
 const linked=await admin.rpc('actif_link_invited_account',{p_user:invited.data.user.id,p_employee:person.data.id,p_actor:user.id,p_demo:false});
 if(linked.error)return new Response('Le rattachement n’a pas abouti. Aucun nouveau droit n’est accordé ; contactez l’administratrice.',{status:409});
 // generateLink sends no email. Only the requesting HR administrator receives this one-time invitation.
 return Response.json({token_hash:invited.data.properties.hashed_token,type:'invite',email:person.data.login_email},{headers:{'Cache-Control':'no-store'}});
});
