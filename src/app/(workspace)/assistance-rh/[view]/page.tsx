
import {T} from '@/components/i18n';
import {notFound} from 'next/navigation';
import {identity} from '@/lib/auth';
import {actifEnabled} from '@/lib/actif';
import {supportEnabled,supportCatalog,supportTickets,supportAssignees} from '@/lib/support-data';
import {supportPeriod} from '@/lib/support';
import {SupportHeading,SupportList,SupportFAQ,SupportKPI} from '@/components/support-screens';
import {SupportCreate} from '@/components/support-create';
import {SupportSettings} from '@/components/support-settings';
import {ActifNotice} from '@/components/actif-common';
const titles:Record<string,string>={nouveau:'Nouveau ticket RH','mes-tickets':'Mes tickets',suivi:'Suivi de mes tickets',faq:'Questions fréquentes',gestion:'Gestion des tickets RH',pilotage:'Pilotage du support RH',parametres:'Paramètres de l’assistance RH'};
export async function generateMetadata({params}:{params:Promise<{view:string}>}){return {title:titles[(await params).view]??'Assistance RH'}}
export default async function Page({params,searchParams}:{params:Promise<{view:string}>;searchParams:Promise<Record<string,string>>}){
 const [{view},p]=await Promise.all([params,searchParams]);if(!actifEnabled()||!titles[view])notFound();
 const {client,employee}=await identity(),rh=employee.role==='RH_ADMIN';if(['gestion','pilotage','parametres'].includes(view)&&!rh)notFound();
 const heading=<SupportHeading title={titles[view]} view={view} rh={rh}/>;
 if(view==='faq')return <>{heading}<SupportFAQ/></>;
 if(!supportEnabled())return <>{heading}<section className="panel"><h2><T k={"Assistance en cours de préparation"}/></h2><p><T k={"Le nouveau module sera disponible après validation et installation de son stockage sécurisé. Les demandes RH existantes restent accessibles depuis le menu."}/></p></section></>;
 const [catalog,tickets,assignees]=await Promise.all([supportCatalog(),supportTickets(),['gestion','parametres'].includes(view)?supportAssignees():Promise.resolve([])]);
 let content;
 if(view==='nouveau'){
  const requests=await client.from('hr_requests').select('id,subject').eq('employee_id',employee.id).order('created_at',{ascending:false}).limit(100);if(requests.error)throw Error('Les démarches RH liées ne peuvent pas être chargées.');
  content=<SupportCreate catalog={catalog} tickets={tickets.filter(t=>t.employee_id===employee.id)} related={requests.data??[]} payslip={p.motif==='bulletin'}/>;
 }else if(view==='pilotage'){
  const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}),from=p.from||today.slice(0,4)+'-01-01',to=p.to||today;
  try{supportPeriod(from,to);content=<SupportKPI tickets={tickets} catalog={catalog} from={from} to={to}/>}catch{content=<p className="notice error" role="alert"><T k={"Période invalide. Utilisez deux dates valides espacées d’un an maximum."}/></p>}
 }else if(view==='parametres')content=<SupportSettings catalog={catalog} p={p}/>;
 else content=<SupportList tickets={view==='gestion'?tickets:tickets.filter(t=>t.employee_id===employee.id||employee.role==='MANAGER'&&t.manager_authorized)} catalog={catalog} assignees={assignees} own={employee.id} p={p} rh={view==='gestion'} follow={view==='suivi'}/>;
 return <>{heading}<ActifNotice p={p}/>{content}</>;
}
