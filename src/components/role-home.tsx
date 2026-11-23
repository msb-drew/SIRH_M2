import {HomeGreeting,HomeBalance,HomeSession,HomeTeam} from './melina-home-parts';

import {DateValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {ArrowRight,Users,CalendarDays,GraduationCap,Inbox,ShieldCheck,FileText} from 'lucide-react';
import type {Data} from '@/lib/data';
import {homeSummary} from '@/lib/home-summary';
import {nameOf} from '@/lib/types';
import {PersonalHome} from './personal-home';
export function RoleHome({d,unread}:{d:Data;unread:number}){
 if(!d.rh&&!d.manager)return <PersonalHome d={d} unread={unread}/>;
 const s=homeSummary(d),first=String(d.user.user_metadata.display_name||d.employee.prenom).split(' ')[0].toLocaleLowerCase('fr').replace(/(^|[-\s])\p{L}/gu,c=>c.toLocaleUpperCase('fr'));
 const quick=[{title:'Planning',sub:d.rh?'Les temps de l’entreprise':'Les temps de mon équipe',href:'/gta/planning',Icon:CalendarDays},{title:'Demandes à valider',sub:s.pending.length+' demande(s) en attente',href:'/gta/validations',Icon:Inbox},{title:'Formation',sub:'Parcours et habilitations',href:'/formation/bilan',Icon:GraduationCap},{title:d.rh?'Documents RH':'Mon équipe',sub:d.rh?'Dossiers et attestations':'Dossiers autorisés',href:d.rh?'/administration/documents':'/collaborateurs',Icon:d.rh?FileText:Users}];
 return <div className="personal-home role-home"><HomeGreeting d={d} first={first} description={d.rh?'Les personnes, les temps et les parcours de votre entreprise.':'Les priorités de votre équipe, réunies dans votre espace.'}/>

 <h2 className="role-quick-title"><T k={"Accès rapides"}/></h2><div className="personal-actions">{quick.map(({title,sub,href,Icon},i)=><Link key={href} href={href} className={'personal-action '+['lavender','blue','green','peach'][i]}><Icon size={22}/><span><strong><T k={title}/></strong><small>{href==='/gta/validations'?<T k="{count} demande(s) en attente" values={{count:s.pending.length}}/>:<T k={sub}/>}</small></span><ArrowRight size={16}/></Link>)}</div>
 <div className="personal-grid melina-home-grid"><HomeTeam d={d} people={s.people} absent={s.absent}/><section className="panel home-balances-card"><div className="panel-heading"><h2><CalendarDays size={20}/><T k={"Congés et compteurs"}/> {d.rh?<T k={"collectifs"}/>:<T k={"de l’équipe"}/>}</h2><Link href="/gta/compteurs"><T k={"Voir les soldes →"}/></Link></div><HomeBalance cp={s.cp} rtt={s.rtt} collective/><p className="muted"><T k={"Somme des soldes actuels de"}/> {s.people.length} <T k={"collaborateurs dans votre périmètre."}/></p><Link href="/gta/statistiques"><T k={"Consulter le tableau de bord →"}/></Link></section>
 <section className="panel home-sessions-card"><div className="panel-heading"><h2><GraduationCap size={20}/><T k={"Sessions à venir"}/><span className="badge">{s.sessions.length}</span></h2><Link href="/formation/sessions"><T k={"Tout voir →"}/></Link></div>{s.sessions.length?s.sessions.slice(0,3).map(session=><HomeSession key={session.id} title={d.courses.find(c=>c.id===session.course_id)?.title||'Formation'} date={session.date} subtitle={session.location||'Lieu à préciser'} href={'/formations/'+session.course_id}/>):<p><T k={"Aucune session à venir dans votre périmètre."}/></p>}</section>
 <section className="panel home-requests-card"><div className="panel-heading"><h2><T k={"Demandes d’absence récentes"}/></h2><Link href="/gta/historique"><T k={"Tout voir →"}/></Link></div>{s.recent.length?s.recent.map(a=><Link className="personal-row" href={'/gta/demandes/'+a.id} key={a.id}><span><strong>{nameOf(d.by.get(a.employee_id))}</strong><small><T k={String(a.kind??'')}/> · {<DateValue iso={a.start_date}/>} — {<DateValue iso={a.end_date}/>}</small></span><span className="badge"><T k={String(a.status??'')}/></span></Link>):<p><T k={"Aucune demande dans votre périmètre."}/></p>}</section>
 <section className="panel home-follow-card"><div className="panel-heading"><h2><ShieldCheck size={20}/><T k={"À suivre"}/></h2></div><Link className="personal-row" href="/notifications"><span><T k={"Notifications non lues"}/></span><strong>{unread}</strong></Link><Link className="personal-row" href="/formation/habilitations"><span><T k={"Habilitations à renouveler ou expirées"}/></span><strong>{s.qualifications.length}</strong></Link>{d.rh&&<Link className="personal-row" href="/demandes-rh"><span><T k={"Demandes RH à traiter"}/></span><ArrowRight size={16}/></Link>}<Link className="personal-row" href="/administration/alertes"><span><T k={"Échéances contractuelles"}/></span><ArrowRight size={16}/></Link></section></div></div>;
}
