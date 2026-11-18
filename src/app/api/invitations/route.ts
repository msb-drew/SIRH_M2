import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {requireActif} from '@/lib/actif-data';
import {isReadOnlyPreview} from '@/lib/preview';
import {isSameRequestOrigin} from '@/lib/request-origin';
export async function POST(req:NextRequest){
 requireActif();if(isReadOnlyPreview())return new Response('Version en lecture seule',{status:403});
 const origin=req.headers.get('origin');if(!isSameRequestOrigin(origin,req.headers.get('host'),req.url))return new Response('Origine refusée',{status:403});
 const {client,employee}=await identity();if(employee.role!=='RH_ADMIN')return new Response('Réservé aux RH',{status:403});
 const form=await req.formData(),id=z.coerce.number().int().positive().safeParse(form.get('employee_id'));if(!id.success)return new Response('Collaborateur invalide',{status:400});
 const fail=()=>NextResponse.redirect(new URL('/collaborateurs/'+id.data+'?erreur='+encodeURIComponent('Invitation non créée : vérifiez que ce dossier manuel utilise une adresse @example.test et ne possède pas déjà un compte.'),origin!),303);
 if(form.get('confirmed')!=='yes')return fail();
 const result=await client.functions.invoke('noria-invite',{body:{employee_id:id.data}});
 const token=z.string().regex(/^[a-zA-Z0-9_-]{32,256}$/).safeParse(result.data?.token_hash),email=z.email().safeParse(result.data?.email);
 if(result.error||!token.success||!email.success||result.data.type!=='invite')return fail();
 const link=new URL('/auth/activation',origin!);link.hash=new URLSearchParams({type:'invite',token_hash:token.data}).toString();
 const text='INVITATION INDIVIDUELLE NORIA RH — DÉMONSTRATION\n\nÀ remettre uniquement à la personne concernée. Ne pas publier ce fichier.\n\nAdresse de connexion : '+email.data+'\n\nActivation personnelle :\n'+link.toString()+'\n\nCe lien est à usage unique et sa durée de validité est limitée par Supabase. La personne choisit elle-même son mot de passe. Aucun mot de passe n’est fourni aux RH.\n';
 return new Response(text,{headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="invitation-noria-'+id.data+'.txt"','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}
