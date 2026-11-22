import type {identity} from '@/lib/auth';
import {readPages} from '@/lib/read-pages';
import {isPayslipFor,type VoiceCommand} from '@/lib/voice-assistant';
import type {AssistantAnswer} from '@/lib/assistant';
/** Read-only commands scoped exclusively to the authenticated employee. */
export async function answerCommand({client,employee}:Pick<Awaited<ReturnType<typeof identity>>,'client'|'employee'>,command:VoiceCommand):Promise<AssistantAnswer>{
 let answer:AssistantAnswer={message:'Précisez votre demande : congés payés, formation Excel ou bulletin de paie.',links:[]};
  if(command.kind==='leave'){
   const movements=await readPages((from,to)=>client.from('balance_movements').select('id,amount').eq('employee_id',employee.id).eq('kind','CP').order('id').range(from,to));
   const cp=Number(employee.cp_initial)+movements.reduce((sum,row)=>sum+Number(row.amount),0);
   answer={message:`Il vous reste ${new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(cp)} jours de congés payés.`,links:[{label:'Voir mes congés',href:'/gta/compteurs'}]};
  }else if(command.kind==='training'){
   const courses=await client.from('courses').select('id,title,status').ilike('title','%Excel%');if(courses.error)throw Error();
   const ids=(courses.data??[]).filter(c=>c.status!=='Annulée').map(c=>c.id);
   const [today,places]=await Promise.all([client.rpc('business_date'),client.rpc('session_places')]);if(today.error||places.error)throw Error();
   const sessions=ids.length?await client.from('sessions').select('id,date,capacity').in('course_id',ids).gte('date',today.data).order('date').limit(100):{data:[],error:null};if(sessions.error)throw Error();
   const available=new Map<string,number>((places.data??[]).map((p:{session_id:string;available:number})=>[p.session_id,Number(p.available)])),count=(sessions.data??[]).filter(s=>(available.get(s.id)??0)>0).length;
   answer={message:!ids.length?'Aucune formation Excel ne figure dans le catalogue.':count?`${count} session(s) Excel à venir ont des places disponibles. La validation habituelle reste nécessaire pour votre inscription.`:'Des formations Excel existent, mais aucune session à venir avec des places disponibles n’est actuellement proposée.',links:[{label:'Voir les formations Excel',href:'/formation/catalogue?q=Excel&assistant=excel'}],navigate:'/formation/catalogue?q=Excel&assistant=excel'};
  }else if(command.kind==='payslip'){
   if(!command.period)answer={message:'Précisez le mois et l’année, par exemple : « mon bulletin de paie de juin 2026 ».',links:[]};
   else{
    const documents=await readPages((from,to)=>client.from('documents').select('id,name,category').eq('employee_id',employee.id).order('id').range(from,to));
    const matches=documents.filter(d=>isPayslipFor({name:String(d.name),category:String(d.category)},command.period!));
    answer=matches.length?{message:`${matches.length} bulletin(s) correspondant à ${command.period} dans votre dossier personnel.`,links:matches.slice(0,10).map(d=>({label:d.name,href:'/api/documents?id='+d.id}))}:{message:`Aucun bulletin de paie identifié pour ${command.period} dans votre dossier. Les éléments variables de paie (EVP) ne constituent pas un bulletin de paie. Vous pouvez contacter les RH ou signaler le document manquant.`,links:[{label:'Mes documents',href:'/collaborateurs/'+employee.id+'?onglet=documents'},{label:'Contacter les RH',href:'/assistance-rh/nouveau?motif=bulletin'}]};
   }
  }
 return answer;
}
