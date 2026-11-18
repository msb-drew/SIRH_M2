import Link from 'next/link';
import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';
import {OrgChart} from '@/components/org-chart';
import {OrgTree} from '@/components/org-tree';import {actifEnabled} from '@/lib/actif';import {teamDirectory} from '@/lib/actif-data';
export const metadata={title:'Organigramme'};
export default async function Page(){if(actifEnabled()){const people=await teamDirectory();return <><header className="hr-heading"><Link href="/tableau-de-bord">← Accueil</Link><h1>Organigramme</h1><p>Les personnes et les équipes de votre périmètre.</p></header><OrgTree people={people}/></>;}const d=await loadData('collaborateurs');if(!d.rh&&!d.manager)notFound();return <><header className="hr-heading"><Link href="/collaborateurs">← Collaborateurs</Link><h1>Organigramme</h1><p>Explorez les liens hiérarchiques de votre périmètre autorisé.</p></header><OrgChart people={d.employees.map(e=>({id:e.id,nom:e.nom,prenom:e.prenom,service:e.service,poste:e.poste,manager_id:e.manager_id,hasPhoto:!!e.avatar_path}))}/></>}
