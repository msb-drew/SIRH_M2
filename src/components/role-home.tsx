import type {ReactNode} from 'react';
import {HomeGreeting,HomeBalance,HomeSession,HomeTeam} from './melina-home-parts';

import {DateValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {ArrowRight,Users,CalendarDays,GraduationCap,Inbox,ShieldCheck,FileText} from 'lucide-react';
import type {Data} from '@/lib/data';
import {homeSummary} from '@/lib/home-summary';
import {nameOf} from '@/lib/types';
import {PersonalHome} from './personal-home';
export function RoleHome({d,unread,alerts}:{d:Data;unread:number;alerts?:ReactNode}){
 if(!d.rh&&!d.manager)return <PersonalHome d={d} unread={unread} priorityAlerts={alerts}/>;
 const s=homeSummary(d),first=String(d.user.user_metadata.display_name||d.employee.prenom).split(' ')[0].toLocaleLowerCase('fr').replace(/(^|[-\s])\p{L}/gu,c=>c.toLocaleUpperCase('fr'));
 const quick=[{title:'Planning',sub:d.rh?'Les temps de l’entreprise':'Les temps de mon équipe',href:'/gta/planning',Icon:CalendarDays},{title:'Demandes à valider',sub:s.pending.length+' demande(s) en attente',href:d.rh?'/gta/validations':'/gta/statistiques#demandes-a-examiner',Icon:Inbox},{title:'Formation',sub:'Parcours et habilitations',href:'/formation/bilan',Icon:GraduationCap},{title:d.rh?'Documents RH':'Mon équipe',sub:d.rh?'Dossiers et attestations':'Dossiers autorisés',href:d.rh?'/administration/documents':'/collaborateurs',Icon:d.rh?FileText:Users}];
 return <div className="personal-home role-home"><HomeGreeting d={d} first={first} description={d.rh?'Vos priorités RH et les actions à mener aujourd’hui.':'Les priorités de votre équipe, réunies dans votre espace.'}/>{alerts}

 <h2 className="role-quick-title"><T k={"Accès rapides"}/></h2><div className="personal-actions">{quick.map(({title,sub,href,Icon},i)=><Link key={href} href={href} className={'personal-action '+['lavender','blue','green','peach'][i]}><Icon size={22}/><span><strong><T k={title}/></strong><small>{href==='/gta/validations'?<T k="{count} demande(s) en attente" values={{count:s.pending.length}}/>:<T k={sub}/>}</small></span><ArrowRight size={16}/></Link>)}</div>
 <div className="personal-grid melina-home-grid"><HomeTeam d={d} people={s.people} absent={s.absent}/><section className="panel home-balances-card"><div className="panel-heading"><h2><CalendarDays size={20}/><T k={"Mes congés"}/></h2><Link href="/gta/compteurs"><T k={"Voir les soldes →"}/></Link></div><HomeBalance cp={d.balance(d.employee.id,'CP')} rtt={d.balance(d.employee.id,'RTT')}/><p className="muted">Mes soldes personnels. Les soldes individuels de votre périmètre restent accessibles dans les compteurs.</p><Link href="/gta/statistiques"><T k={"Consulter le tableau de bord →"}/></Link></section>
 <section className="panel home-sessions-card"><div className="panel-heading"><h2><GraduationCap size={20}/><T k={"Sessions de formation à venir"}/><span className="badge">{s.sessions.length}</span></h2><Link href="/formation/sessions"><T k={"Tout voir →"}/></Link></div>{s.sessions.length?s.sessions.slice(0,3).map(session=><HomeSession key={session.id} title={d.courses.find(c=>c.id===session.course_id)?.title||'Formation'} date={session.date} subtitle={[d.courses.find(c=>c.id===session.course_id)?.format,session.location||'Lieu à préciser'].filter(Boolean).join(' · ')} href={'/formations/'+session.course_id}/>):<p><T k={"Aucune session de formation prévue dans les 90 prochains jours."}/></p>}</section>
 <section className="panel home-requests-card"><div className="panel-heading"><h2><T k={"Demandes d’absence récentes"}/></h2><Link href="/gta/historique"><T k={"Tout voir →"}/></Link></div>{s.recent.length?s.recent.map(a=><Link className="personal-row" href={'/gta/demandes/'+a.id} key={a.id}><span><strong>{nameOf(d.by.get(a.employee_id))}</strong><small><T k={String(a.kind??'')}/> · {<DateValue iso={a.start_date}/>} — {<DateValue iso={a.end_date}/>}</small></span><span className="badge"><T k={String(a.status??'')}/></span></Link>):<p><T k={"Aucune demande dans votre périmètre."}/></p>}</section>
 <section className="panel home-follow-card"><div className="panel-heading"><h2><ShieldCheck size={20}/><T k={"À suivre"}/></h2></div><Link className="personal-row" href="/notifications"><span><T k={"Notifications non lues"}/></span><strong>{unread}</strong></Link><Link className="personal-row" href="/formation/habilitations"><span><T k={"Habilitations à renouveler ou expirées"}/></span><strong>{s.qualifications.length}</strong></Link>{d.rh&&<Link className="personal-row" href="/demandes-rh"><span><T k={"Demandes RH à traiter"}/></span><ArrowRight size={16}/></Link>}<Link className="personal-row" href="/administration/alertes"><span><T k={"Échéances contractuelles"}/></span><ArrowRight size={16}/></Link></section></div></div>;
}
