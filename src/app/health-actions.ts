'use server';
import {z} from 'zod';import {redirect} from 'next/navigation';import {revalidatePath} from 'next/cache';
import {identity} from '@/lib/auth';import {requireActif} from '@/lib/actif-data';import {isReadOnlyPreview} from '@/lib/preview';
export async function changeHealthRequest(f:FormData){
 requireActif();let error='';
 try{if(isReadOnlyPreview())throw Error('Prévisualisation en lecture seule.');const {employee,client}=await identity();if(employee.role!=='COLLABORATEUR')throw Error('Cette action est personnelle.');if(f.get('confirmed')!=='yes')throw Error('Confirmez la modification de votre demande.');
 const id=z.uuid().parse(f.get('id')),action=z.enum(['change','cancel']).parse(f.get('action')),preferred=action==='change'?z.iso.date().parse(f.get('preferred')):null;
 const r=await client.rpc('noria_health_change',{p_id:id,p_action:action,p_preferred:preferred});if(r.error)throw Error(r.error.message);
 }catch(e){error=e instanceof Error?e.message:'La demande ne peut pas être modifiée.'}
 revalidatePath('/sante-au-travail/mes-rendez-vous');revalidatePath('/administration/visites-medicales');
 redirect('/sante-au-travail/mes-rendez-vous?'+new URLSearchParams(error?{erreur:error}:{succes:'1'}));
}
