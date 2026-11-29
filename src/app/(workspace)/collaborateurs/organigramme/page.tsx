import {orgEmploymentStatus} from '@/lib/org-status';
import {identity} from '@/lib/auth';import {readPages} from '@/lib/read-pages';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';
import {OrgChart} from '@/components/org-chart';
import {OrgTree} from '@/components/org-tree';import {actifEnabled} from '@/lib/actif';import {teamDirectory} from '@/lib/actif-data';
export const metadata={title:'Organigramme'};
export default async function Page(){if(actifEnabled()){const {employee,client}=await identity();const [directory,labels]=await Promise.all([teamDirectory(),readPages(async(from,to)=>{const r=await client.rpc('employee_snapshot').select('id,contrat,hired:details->>date_embauche,ended:details->>date_fin_contrat').order('id').range(from,to);if(r.error)return {data:null,error:r.error};if(!Array.isArray(r.data))throw Error('Annuaire indisponible');return {data:r.data,error:null};})]);const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(new Date()),by=new Map(labels.map(e=>[e.id,e]));const people=directory.map(p=>{const e=by.get(p.id);return {...p,...(p.can_open&&e?{contract:e.contrat,status:orgEmploymentStatus(e.hired,e.ended,today)}:{})};});return <><header className="hr-heading adp-page"><Link href="/tableau-de-bord"><T k={"← Accueil"}/></Link><h1><T k={"Organigramme"}/></h1><p><T k={"Les personnes et les équipes de votre périmètre."}/></p></header><OrgTree people={people} viewerId={employee.id} focusId={employee.role==='COLLABORATEUR'?(employee.manager_id||employee.id):employee.id} startFocused={employee.role!=='RH_ADMIN'}/></>;}const d=await loadData('collaborateurs');if(!d.rh&&!d.manager)notFound();return <><header className="hr-heading"><Link href="/collaborateurs"><T k={"← Collaborateurs"}/></Link><h1><T k={"Organigramme"}/></h1><p><T k={"Explorez les liens hiérarchiques de votre périmètre autorisé."}/></p></header><OrgChart people={d.employees.map(e=>({id:e.id,nom:e.nom,prenom:e.prenom,service:e.service,poste:e.poste,manager_id:e.manager_id,hasPhoto:!!e.avatar_path}))}/></>}
