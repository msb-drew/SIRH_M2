import {planningPeople,planningVisibleKey} from '@/lib/planning-view';

import {T} from '@/components/i18n';
import {actifEnabled} from '@/lib/actif';
import {loadPlanningData,planningPeriod} from '@/lib/planning-data';
import {ActifPlanning} from '@/components/actif-planning';
import {notFound,redirect} from 'next/navigation';
import {AbsenceCounters} from '@/components/absence-counters';
import {AbsenceRegister} from '@/components/absence-register';
import Link from 'next/link';
import {loadData} from '@/lib/data';
import {AbsenceWorkspace} from '@/components/absence-workspace';
import {ManagerDashboard} from '@/components/manager-dashboard';
const views:Record<string,[string,string]>={planning:['Planning','planning'],demandes:['Demandes d’absence','historique'],'nouvelle-demande':['Nouvelle demande d’absence','nouvelle'],validations:['Demandes de l’équipe à valider','demandes'],compteurs:['Compteurs de congés','compteurs'],historique:['Historique des absences','historique'],statistiques:['Tableau de bord GTA','statistiques']};
export async function generateMetadata({params}:{params:Promise<{view:string}>}){return {title:views[(await params).view]?.[0]||'Temps et absences'}}
export default async function Page({params,searchParams}:{params:Promise<{view:string}>;searchParams:Promise<Record<string,string>>}){
 const [{view},p]=await Promise.all([params,searchParams]);if(!views[view])notFound();const range=view==='planning'&&actifEnabled()?planningPeriod(p,new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'})):undefined;let d=await loadData(range?'gta-planning':view==='planning'?'gta':'gta-lists',undefined,undefined,range?.start,range?.end);if(['validations','statistiques'].includes(view)&&!d.rh&&!d.manager)notFound();if(view==='demandes'&&!d.rh&&!d.manager)d={...d,employees:[d.employee],absences:d.absences.filter(a=>a.employee_id===d.employee.id)};
 if(view==='validations'&&d.manager)redirect('/gta/statistiques');
 const selectedPlanningPeople=range?planningPeople(d.employees,p):[];
 return <div className="gta-page" data-gta-view={view}><header className="hr-heading"><Link href="/tableau-de-bord"><T k={"← Accueil"}/></Link><h1><T k={view==='nouvelle-demande'?'Nouvelle absence':views[view][0]}/></h1>{view==='demandes'&&<p><T k={"Suivez les demandes d’absence en cours et leur état de traitement."}/></p>}</header>{p.erreur&&<p className="notice error" role="alert">{p.erreur}</p>}{p.succes&&<p className="notice" role="status"><T k={"L’opération a été enregistrée."}/></p>}{['demandes','historique','validations'].includes(view)?<AbsenceRegister d={d} p={p} view={view as 'demandes'|'historique'|'validations'}/>:view==='compteurs'?<AbsenceCounters d={d} p={p}/>:view==='statistiques'?<ManagerDashboard d={d} month={p.mois} pageNumber={p.page} pendingPage={p.demandesPage} filters={p}/>:view==='planning'&&actifEnabled()?<ActifPlanning d={d} a={await loadPlanningData(range!.start,range!.end,p.saisie||'',planningVisibleKey(selectedPlanningPeople,p,d.by.has(Number(p.personne))?Number(p.personne):d.employee.id),selectedPlanningPeople.length===d.employees.length?'all':selectedPlanningPeople.map(e=>e.id).join(','),p.types||'',p.etat||'')} p={p}/>:<AbsenceWorkspace d={d} p={{...p,vue:views[view][1],dedicated:'1',path:'/gta/'+view}}/>}</div>;
}
