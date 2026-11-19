
import {DateValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {Users,CalendarDays,GraduationCap,Clock3,Zap,ShieldCheck,CalendarClock,ArrowRight,FolderClosed} from 'lucide-react';
import type { Data } from '@/lib/data';
import { nameOf,num,dateFR } from '@/lib/types';
import {weekBounds} from '@/lib/calendar';
import { absenceOnDay,qualificationRows,shiftDay,dateList } from '@/lib/people-view';
import { Panel,Table,Bars,Person,countBy } from './screens';
import { Alerts } from './screens-extra';
import {QuickActionItems,RingBreakdown,SectionTitle} from './visual-system';
const statIcons=[Users,CalendarDays,CalendarClock,GraduationCap];
export function MetricLinks({items}:{items:{label:string;value:string;sub:string;href:string}[]}) {
 return <div className="metrics metric-links">{items.map((x,i)=>{const Icon=statIcons[i%statIcons.length];return <Link key={x.label} href={x.href} className={'stat-card stat-'+i}><span className="metric-icon"><Icon size={27} strokeWidth={1.8} aria-hidden="true"/></span><div className="metric-copy"><strong>{x.value}</strong><span>{x.label}</span><small>{x.sub}<ArrowRight size={13} aria-hidden="true"/></small></div></Link>})}</div>;
}
export function QuickActions({d}:{d:Data}) {return <QuickActionItems documents={d.rh?'/administration':'/collaborateurs/'+d.employee.id+'?onglet=documents'}/>}
export function PeopleHome({d}:{d:Data}) {
 const stats=d.rh?d.employees:d.manager?d.employees.filter(e=>e.manager_id===d.employee.id):[d.employee];
 const ids=new Set(stats.map(e=>e.id)),pending=d.absences.filter(a=>a.status==='En attente'&&ids.has(a.employee_id));
 const onDate=d.absences.filter(a=>ids.has(a.employee_id)&&absenceOnDay(a,d.current)),qs=qualificationRows(d);
 const upcoming=d.sessions.filter(s=>s.date>=d.current&&s.date<=shiftDay(d.current,90)&&!['Annulée','Annulé'].includes(d.courses.find(c=>c.id===s.course_id)?.status)).sort((a,b)=>a.date.localeCompare(b.date));
 const recent=d.absences.filter(a=>ids.has(a.employee_id)).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).slice(0,4);
 const contracts=countBy(stats,'contrat').sort((a,b)=>b[1]-a[1]).map(([label,value])=>({label,value}));
 const events=[...upcoming.map(s=>({id:s.id,date:s.date,label:d.courses.find(c=>c.id===s.course_id)?.title??'Session de formation',sub:'Session de formation',href:'/formation?vue=gestion'})),...d.interviews.filter(i=>i.date.slice(0,10)>=d.current).map(i=>({id:i.id,date:i.date.slice(0,10),label:'Entretien de recrutement',sub:'À '+new Date(i.date).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}),href:'/recrutement'}))].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 const eventWeek=weekBounds(events[0]?.date||d.current);
 return <div className="home-design">
  <p className="scope-summary">{d.rh?<T k={"Gérez facilement vos équipes et vos démarches RH."}/>:d.manager?<T k={"Votre équipe et ses démarches, en un coup d’œil."}/>:<T k={"Retrouvez vos demandes et votre parcours professionnel."}/>}</p>
  <MetricLinks items={[{label:d.rh?'Collaborateurs':d.manager?'Équipe directe':'Congés payés disponibles',value:d.rh||d.manager?String(stats.length):num(d.balance(d.employee.id,'CP'))+' j',sub:d.rh?new Set(stats.map(e=>e.service)).size+' services · Voir la liste':'Voir mon périmètre',href:'/collaborateurs'},{label:'Demandes en attente',value:String(pending.length),sub:'Voir les demandes',href:'/gta?vue=demandes'},{label:'Absents aujourd’hui',value:String(new Set(onDate.map(a=>a.employee_id)).size),sub:dateFR(d.current)+' · Planning',href:'/gta?vue=planning&date='+d.current},{label:'Formations à venir',value:String(upcoming.length),sub:'Sessions sous 90 jours',href:'/formation?vue=gestion'}]}/>
  <section className="panel quick-panel"><h2><SectionTitle icon={Zap}><T k={"Actions rapides"}/></SectionTitle></h2><QuickActions d={d}/></section>
  <div className="home-overview-grid">
   <section className="panel recent-panel"><div className="panel-heading"><h2><SectionTitle icon={Clock3}><T k={"Demandes récentes"}/></SectionTitle></h2><Link href="/gta?vue=historique"><T k={"Voir tout"}/> <ArrowRight size={13}/></Link></div><div className="request-list">{recent.length?recent.map(a=><Link key={a.id} href={'/gta?absence='+a.id}><span className={'request-symbol '+(a.kind==='CP'?'cp':'other')}><CalendarDays size={19}/></span><div><strong>{a.kind==='CP'?<T k={"Congés payés"}/>:a.kind}</strong><small>{nameOf(d.by.get(a.employee_id))} · {<DateValue iso={a.created_at}/>}</small></div><span className={'status-label '+(a.status==='Validée'?'approved':a.status==='Refusée'?'refused':'waiting')}><T k={String(a.status??'')}/></span></Link>):<p className="empty"><T k={"Aucune demande enregistrée dans votre périmètre."}/></p>}</div></section>
   <section className="panel contracts-panel"><div className="panel-heading"><h2><SectionTitle icon={Users}>{d.rh?<T k={"L’entreprise en un coup d’œil"}/>:<T k={"Mon périmètre"}/>}</SectionTitle></h2><Link href="/collaborateurs"><T k={"Voir la liste"}/> <ArrowRight size={13}/></Link></div><RingBreakdown rows={contracts} total={stats.length} label="collaborateurs"/></section>
   <section className="panel events-panel"><div className="panel-heading"><h2><SectionTitle icon={CalendarClock}><T k={"Événements à venir"}/></SectionTitle></h2><Link href="/formation"><T k={"Voir tout"}/> <ArrowRight size={13}/></Link></div><div className="event-list">{events.length?events.map(e=><Link href={e.href} key={e.id}><span className="event-date"><strong>{e.date.slice(8)}</strong><small>{new Date(e.date+'T12:00Z').toLocaleDateString('fr-FR',{month:'short'})}</small></span><div><strong>{e.label}</strong><small>{e.sub}</small></div><ArrowRight size={14}/></Link>):<p className="empty"><T k={"Aucun événement à venir enregistré."}/></p>}</div><div className="event-week"><p><T k={"Semaine du"}/> {<DateValue iso={eventWeek.start}/>}</p><div>{dateList(eventWeek.start,eventWeek.end).map(day=><span key={day} className={events.some(e=>e.date===day)?'has-event':''} title={dateFR(day)+(events.some(e=>e.date===day)?' · Événement programmé':'')}><small>{new Date(day+'T12:00Z').toLocaleDateString('fr-FR',{weekday:'short'}).slice(0,2)}</small><strong>{day.slice(8)}</strong></span>)}</div></div></section>
  </div>
  <section className="panel qualification-panel"><div className="panel-heading"><h2><SectionTitle icon={ShieldCheck}><T k={"Habilitations de formation"}/></SectionTitle></h2><Link href="/formation?vue=habilitations"><T k={"Consulter les habilitations"}/> <ArrowRight size={13}/></Link></div><div className="qualification-band">{['Expirée','À renouveler','Valide','Non renseignée'].map((status,i)=><Link href={'/formation?vue=habilitations&qstatus='+encodeURIComponent(status)+'#habilitations'} key={status} className={'qualification-state state-'+i}><span className="state-dot"/><strong>{qs.filter(q=>q.status===status).length}</strong><span>{['Expirées','À renouveler sous 90 jours','Valides','Obtention à renseigner'][i]}</span><ArrowRight size={15}/></Link>)}</div></section>
  <div className="home-bottom-grid"><Panel title="Répartition des effectifs par service" action={<Link href="/collaborateurs"><T k={"Voir les collaborateurs →"}/></Link>}><Bars rows={countBy(stats,'service')}/></Panel><Panel title="Présence des équipes" action={<Link href="/gta"><T k={"Ouvrir le planning →"}/></Link>}><Table headers={['Collaborateur','Situation aujourd’hui']} rows={stats.slice(0,4).map(e=>[<Person d={d} id={e.id}/>,onDate.find(a=>a.employee_id===e.id)?.kind??'Aucune absence validée'])}/><small><T k={"Situation issue des absences validées."}/></small></Panel></div>
  <details className="home-alerts"><summary><ShieldCheck size={18}/> <T k={"Échéances et alertes RH"}/> <ArrowRight size={16}/></summary><Alerts d={d}/></details>
 </div>;
}
