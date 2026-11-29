'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {z} from 'zod';
import {identity} from '@/lib/auth';
import {requireHRRequests} from '@/lib/hr-requests';
import {isReadOnlyPreview} from '@/lib/preview';
const uuid=z.string().uuid();
const text=(form:FormData,key:string)=>String(form.get(key)||'');
const nullableDate=z.union([z.literal(''),z.iso.date()]).transform(s=>s||null);
const draft=z.object({id:z.union([z.literal(''),uuid]),category:z.enum(['transport','mobilite','acompte','arret']),subject:z.string().trim().min(1,'Donnez un intitulé à votre demande.').max(200),description:z.string().max(4000),amount:z.union([z.literal(''),z.coerce.number().positive().max(100000)]),starts:nullableDate,ends:nullableDate}).refine(v=>!v.starts||!v.ends||v.ends>=v.starts,{message:'La date de fin doit suivre la date de début.'});
function refresh(){for(const path of ['/mes-demandes-rh','/demandes-rh','/notifications','/tableau-de-bord'])revalidatePath(path,'layout')}
function result(path:string,error?:string):never{redirect(path+'?'+(error?'erreur='+encodeURIComponent(error):'succes=1'))}
async function writable(){requireHRRequests();if(isReadOnlyPreview())throw new Error('Cette prévisualisation est en lecture seule.');return identity()}
export async function saveHRRequest(form:FormData){
 const parsed=draft.safeParse({id:text(form,'id'),category:text(form,'category'),subject:text(form,'subject'),description:text(form,'description'),amount:text(form,'amount'),starts:text(form,'starts_on'),ends:text(form,'ends_on')});
 if(!parsed.success)result('/mes-demandes-rh',parsed.error.issues[0].message);
 const v=parsed.data;let id:string;
 try{const {client,employee}=await writable();if(employee.role==='RH_ADMIN')throw Error('Utilisez votre profil Collaborateur pour vos demandes personnelles.');const {data,error}=await client.rpc('hr_save_request',{rid:v.id||null,kind:v.category,title:v.subject,body:v.description,requested_amount:v.amount===''?null:v.amount,first_day:v.starts,last_day:v.ends});if(error)throw new Error(error.message);id=data;}catch(e){result(v.id?'/mes-demandes-rh/'+v.id:'/mes-demandes-rh/nouvelle/'+v.category,e instanceof Error?e.message:'Enregistrement impossible.');}
 refresh();result('/mes-demandes-rh/'+id);
}
export async function submitHRRequest(form:FormData){
 const id=uuid.parse(text(form,'id'));try{const {client,employee}=await writable();if(employee.role==='RH_ADMIN')throw Error('Utilisez votre profil Collaborateur pour vos demandes personnelles.');const {error}=await client.rpc('hr_submit_request',{rid:id});if(error)throw new Error(error.message)}catch(e){result('/mes-demandes-rh/'+id,e instanceof Error?e.message:'Envoi impossible.');}refresh();result('/mes-demandes-rh/'+id);
}
export async function decideHRRequest(form:FormData){
 const id=uuid.parse(text(form,'id')),decision=z.enum(['En cours','Validée','Refusée']).parse(text(form,'decision')),note=z.string().max(4000).parse(text(form,'note'));
 try{const {client,employee}=await writable();if(employee.role!=='RH_ADMIN')throw new Error('Traitement réservé aux RH.');if(decision==='Refusée'&&!note.trim())throw new Error('Un motif de refus est obligatoire.');const {error}=await client.rpc('hr_decide_request',{rid:id,decision,note});if(error)throw new Error(error.message)}catch(e){result('/demandes-rh/'+id,e instanceof Error?e.message:'Traitement impossible.');}refresh();result('/demandes-rh/'+id);
}
export async function openHRNotification(form:FormData){
 const id=uuid.parse(text(form,'id'));const {client,employee}=await writable();const {data,error}=await client.rpc('hr_read_notification',{nid:id});if(error||!uuid.safeParse(data).success)result('/notifications','Notification indisponible.');refresh();redirect((employee.role==='RH_ADMIN'?'/demandes-rh/':'/mes-demandes-rh/')+data);
}
