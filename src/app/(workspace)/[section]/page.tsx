
import {loadPeopleDirectory} from '@/lib/people-directory-data';
import {T} from '@/components/i18n';import {ActifHomeAlerts} from '@/components/actif-home-alerts';
import {supportUnreadCount} from '@/lib/support-data';
import {canonicalSection} from '@/lib/canonical-navigation';
import {actifUnreadCount} from '@/lib/actif-data';
import {actifEnabled,productName} from '@/lib/actif';
import {RoleHome} from '@/components/role-home';import {NewsHighlights} from '@/components/news-highlights';
import {PersonalHome} from '@/components/personal-home';
import {unreadHRCount} from '@/lib/hr-requests';
import {V3Settings} from '@/components/v3-settings';
import {PayrollV3} from '@/components/planning-v3';
import {OrgChart} from '@/components/org-chart';
import {RecruitmentV3} from '@/components/recruitment-v3';
import {TrainingV3} from '@/components/training-v3';
import {redirect} from 'next/navigation';
import { notFound } from 'next/navigation';
import { loadData } from '@/lib/data';
import { PeopleHome } from '@/components/people-home';
import { AbsenceWorkspace } from '@/components/absence-workspace';
import { AccessOverview } from '@/components/access-overview';
import Link from 'next/link';
import { HeadingIcon,PeopleArtwork } from '@/components/visual-system';
import { PeopleDirectory } from '@/components/people-directory';
import { EVP,Training,titles } from '@/components/screens';
import { Recruitment,Administration,Settings } from '@/components/screens-extra';
import Importer from '@/components/importer';
export default async function Screen({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<Record<string,string>>}){const [{section},p]=await Promise.all([params,searchParams]);if(!titles[section])notFound();const canonical=canonicalSection(section,p);if(canonical)redirect(canonical);if(section==='evp')redirect('/gta?'+new URLSearchParams({...p,vue:'paie'}));if(section==='gta'&&p.absence)redirect('/gta/demandes/'+encodeURIComponent(p.absence));if(section==='collaborateurs'&&actifEnabled()){const {d:directory,summary}=await loadPeopleDirectory(p);return <><div className="melina-heading"><div><h1><T k={"Dossiers salariés"}/></h1><p><T k={"Administration du personnel ·"}/> {summary.globalCount} <T k={"collaborateurs dans votre périmètre"}/></p></div>{directory.rh&&<Link className="button" href="/collaborateurs/nouveau"><T k={"+ Ajouter un collaborateur"}/></Link>}</div><PeopleDirectory d={directory} p={p} summary={summary}/></>;}const [d,homeCounts]=await Promise.all([loadData(section==='tableau-de-bord'&&actifEnabled()?'accueil':section),section==='tableau-de-bord'?Promise.all([unreadHRCount(),actifUnreadCount(),supportUnreadCount()]):Promise.resolve(null)]);if(section==='tableau-de-bord'){const unread=(homeCounts||[]).reduce((sum,value)=>sum+value,0);return actifEnabled()?<><RoleHome d={d} unread={unread} alerts={<ActifHomeAlerts d={d}/>}/><NewsHighlights/></>:<PersonalHome d={d} unread={unread}/>;}if(['parametres','import','acces'].includes(section)&&!d.rh)notFound();let audit=[];if(section==='parametres'){const {client}=await import('@/lib/auth').then(m=>m.identity());const {data,error}=await client.from('audit_log').select('*').order('id',{ascending:false}).limit(100);if(error)throw new Error(error.message);audit=data??[];}return <><div className="workspace-breadcrumb"><Link href="/tableau-de-bord"><T k={"Accueil"}/></Link><span>›</span><span>{<T k={titles[section]}/>}</span></div><div className="page-heading"><div className="page-title-group"><HeadingIcon section={section}/><div><p className="eyebrow">{d.rh?<T k={"Pilotage RH"}/>:d.manager?<T k={"Mon équipe"}/>:<T k={"Mon espace"}/>}</p><h1>{<T k={titles[section]}/>}</h1></div></div>{section==='tableau-de-bord'&&<PeopleArtwork/>}<span className="muted">{new Date(d.current+'T12:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}{d.demoClock?<T k={" · simulation"}/>:''}</span>{actifEnabled()&&section==='collaborateurs'&&d.rh&&<Link className="button" href="/collaborateurs/nouveau"><T k={"+ Ajouter un collaborateur"}/></Link>}</div>{p.erreur&&<p role="alert" className="notice error">{p.erreur}</p>}{p.succes&&<p role="status" className="notice success"><T k={"L’opération a été enregistrée."}/></p>}{section==='tableau-de-bord'?<PeopleHome d={d}/>:section==='collaborateurs'?(p.vue==='organigramme'?<OrgChart people={d.employees.map(e=>({id:e.id,nom:e.nom,prenom:e.prenom,service:e.service,poste:e.poste,manager_id:e.manager_id,hasPhoto:!!e.avatar_path}))}/>:<PeopleDirectory d={d} p={p}/>):section==='gta'?(p.vue==='paie'?<><Link href='/gta'><T k={"← Temps et absences"}/></Link><h2><T k={"Préparation mensuelle de la paie"}/></h2><EVP d={d} p={p}/><PayrollV3 d={d} p={p}/></>:<AbsenceWorkspace d={d} p={p}/>):section==='evp'?<EVP d={d} p={p}/>:section==='formation'?<TrainingV3 d={d} p={p}/>:section==='recrutement'?<RecruitmentV3 d={d} p={p}/>:section==='administration'?<Administration d={d} p={p}/>:section==='acces'?<AccessOverview d={d} p={p}/>:section==='parametres'?<><Settings d={d} audit={audit}/><V3Settings d={d}/></>:<section className="panel"><Importer/></section>}</>}

export async function generateMetadata({params}:{params:Promise<{section:string}>}){return {title:titles[(await params).section]||productName()}}
