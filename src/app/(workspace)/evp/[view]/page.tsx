import {actifEnabled} from '@/lib/actif';
import {EVPEntryGrid} from '@/components/evp-entry-grid';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {loadData} from '@/lib/data';
import {EVP,Panel,Table} from '@/components/screens';
import {PayrollV3} from '@/components/planning-v3';
import {dateFR} from '@/lib/types';
const views:Record<string,string>={saisie:'Saisie des éléments variables',consultation:'Consultation des éléments variables',validation:'Validation RH des variables',historique:'Historique des périodes de paie',planning:'Préparation de la paie'};
export async function generateMetadata({params}:{params:Promise<{view:string}>}){return {title:views[(await params).view]||'Éléments variables de paie'}}
export default async function Page({params,searchParams}:{params:Promise<{view:string}>;searchParams:Promise<Record<string,string>>}){if(actifEnabled())notFound();const [{view},p]=await Promise.all([params,searchParams]);if(!views[view])notFound();const d=await loadData(view==='planning'?'gta':'evp');if(!d.rh&&!d.manager||['saisie','validation','planning'].includes(view)&&!d.rh)notFound();return <><header className="hr-heading"><Link href="/tableau-de-bord">← Accueil</Link><h1>{views[view]}</h1></header>{p.erreur&&<p className="notice error" role="alert">{p.erreur}</p>}{p.succes&&<p className="notice" role="status">L’opération a été enregistrée.</p>}{view==='saisie'?<EVPEntryGrid d={d} p={p}/>:view==='planning'?<PayrollV3 d={d} p={p}/>:view==='historique'?<Panel title="Périodes enregistrées"><Table headers={['Mois','Statut','Consultation','Export']} rows={[...d.pay_periods].sort((a,b)=>b.month.localeCompare(a.month)).map(period=>[dateFR(period.month).slice(3),period.status,<Link href={'/evp/consultation?period='+period.id}>Consulter →</Link>,<a href={'/api/export?kind=evp&period='+period.id}>CSV</a>])}/></Panel>:<EVP d={d} p={{...p,vue:view,dedicated:'1'}}/>}</>}
