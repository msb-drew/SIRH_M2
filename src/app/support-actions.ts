'use server';
import {z} from 'zod';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {identity} from '@/lib/auth';
import {requireSupport} from '@/lib/support-data';
import {isReadOnlyPreview} from '@/lib/preview';
import {supportStatuses} from '@/lib/support';
const uuid=z.string().uuid(),text=(f:FormData,k:string)=>String(f.get(k)??'');
const nullableUuid=z.union([z.literal(''),uuid]).transform(s=>s||null);
function refresh(){for(const p of ['/assistance-rh','notifications','tableau-de-bord'])revalidatePath(p.startsWith('/')?p:'/'+p,'layout')}
async function context(){requireSupport();if(isReadOnlyPreview())throw Error('Cette prévisualisation est en lecture seule.');return identity()}
function friendly(e:unknown){return e instanceof z.ZodError?'Vérifiez les champs obligatoires et les formats indiqués.':e instanceof Error?e.message:'Enregistrement impossible. Réessayez.'}
/** Returns the persisted id before optional attachment upload, avoiding duplicate ticket creation. */
export async function createSupportTicket(form:FormData):Promise<{id?:string;error?:string}>{
 try{
  const v=z.object({category:uuid,subcategory:uuid,subject:z.string().trim().min(5).max(200),description:z.string().trim().min(20).max(6000),date:z.union([z.literal(''),z.iso.date()]),related:nullableUuid,confirm:z.literal('yes')}).parse({category:text(form,'category'),subcategory:text(form,'subcategory'),subject:text(form,'subject'),description:text(form,'description'),date:text(form,'issue_date'),related:text(form,'related'),confirm:text(form,'confirmed')});
  const {client}=await context(),r=await client.rpc('support_create',{p_category:v.category,p_subcategory:v.subcategory,p_subject:v.subject,p_description:v.description,p_issue_date:v.date||null,p_related:v.related,p_duplicate_confirm:text(form,'distinct')==='yes'});if(r.error)throw Error(r.error.message);refresh();return {id:uuid.parse(r.data)};
 }catch(e){return {error:friendly(e)}}
}
export async function supportAction(form:FormData){
 const operation=text(form,'operation');let back='/assistance-rh/gestion',error='';
 try{
  const {client,employee}=await context();
  if(operation==='read'){
   const r=await client.rpc('support_read_notification',{p_id:uuid.parse(text(form,'id'))});if(r.error)throw Error(r.error.message);back='/assistance-rh/tickets/'+uuid.parse(r.data);
  }else if(operation==='configure'){
   if(employee.role!=='RH_ADMIN')throw Error('Paramétrage réservé aux RH.');back='/assistance-rh/parametres';
   const kind=z.enum(['category','subcategory','priority']).parse(text(form,'kind'));
   const data:Record<string,unknown>={id:text(form,'config_id')||null,label:text(form,'label'),active:text(form,'active')==='yes'};
   if(data.id)uuid.parse(data.id);
   if(kind==='category')Object.assign(data,{help_text:text(form,'help_text'),asks_date:text(form,'asks_date')==='yes',needs_qualification:text(form,'needs_qualification')==='yes'});
   if(kind==='subcategory')data.category_id=uuid.parse(text(form,'category_id'));
   if(kind==='priority')Object.assign(data,{description:text(form,'description'),rank:z.coerce.number().int().min(1).max(10).parse(text(form,'rank')),is_default:text(form,'is_default')==='yes'});
   const r=await client.rpc('support_configure',{p_kind:kind,p_data:data});if(r.error)throw Error(r.error.message);
  }else{
   const id=uuid.parse(text(form,'ticket_id'));back='/assistance-rh/tickets/'+id;
   let r;
   if(operation==='reply')r=await client.rpc('support_reply',{p_ticket:id,p_body:z.string().trim().min(1).max(6000).parse(text(form,'body'))});
   else if(operation==='transition')r=await client.rpc('support_transition',{p_ticket:id,p_status:z.enum(supportStatuses).parse(text(form,'status')),p_note:z.string().trim().min(10).max(2000).parse(text(form,'note'))});
   else if(operation==='manage'){
    if(employee.role!=='RH_ADMIN')throw Error('Attribution réservée aux RH.');
    r=await client.rpc('support_manage',{p_ticket:id,p_category:uuid.parse(text(form,'category')),p_subcategory:uuid.parse(text(form,'subcategory')),p_priority:uuid.parse(text(form,'priority')),p_reason:z.string().trim().min(10).max(2000).parse(text(form,'reason')),p_assignee:nullableUuid.parse(text(form,'assignee')),p_manager_authorized:text(form,'manager_authorized')==='yes'});
   }else throw Error('Action inconnue.');
   if(r.error)throw Error(r.error.message);
  }
 }catch(e){error=friendly(e)}
 refresh();redirect(back+'?'+(error?'erreur='+encodeURIComponent(error):'succes=1'));
}
