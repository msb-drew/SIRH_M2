import {T as RuntimeLabelText} from '@/components/i18n';
import {EmployeeAvatar} from './employee-avatar';
import Link from 'next/link';
import {ArrowRight, CalendarDays, GraduationCap, Users} from 'lucide-react';
import {DateValue, NumberValue, T} from './i18n';
import type {Data} from '@/lib/data';

/** The figures and dates in this illustration are deliberately omitted: only live cards carry data. */
export function WorkspaceIllustration(){
 return <svg className="melina-workspace-art" viewBox="0 0 360 160" aria-hidden="true"><rect x="62" y="24" width="214" height="127" rx="12" fill="#c6dbf8"/><rect x="70" y="32" width="198" height="110" rx="7" fill="#fff"/><path d="M70 54h198" stroke="#dbe8f8"/><circle cx="84" cy="43" r="3" fill="#5188cd"/><circle cx="95" cy="43" r="3" fill="#a1bfe6"/><rect x="83" y="68" width="54" height="61" rx="5" fill="#edf4fe"/><circle cx="110" cy="86" r="9" fill="#a7c6ef"/><path d="M94 116q0-22 16-22t16 22" fill="#6d9dd9"/>{[0,1,2].map(i=><g key={i}><rect x="151" y={72+i*20} width="76" height="5" rx="2.5" fill="#b8ceeb"/><rect x="239" y={70+i*20} width="14" height="9" rx="3" fill={i===1?'#c8e4dc':'#dbe9fa'}/></g>)}<path d="M50 151h241l18 8H32z" fill="#8eafda"/><path d="M310 142v-53m0 28q-34-6-30-31 31 1 30 31m0-12q24-6 24-30-27 5-24 30m0-18q-20-9-14-31 22 8 14 31" fill="#70a994" stroke="#5a8e7d" strokeWidth="2"/><path d="M293 133h34l-5 26h-24z" fill="#cbdcf0"/><circle cx="44" cy="52" r="19" fill="#e1edfc"/><path d="M36 52l6 6 11-13" fill="none" stroke="#4d80c4" strokeWidth="3" strokeLinecap="round"/></svg>;
}

export function HomeGreeting({d,first,description}:{d:Data;first:string;description:string}){
 return <header className="personal-greeting melina-home-greeting"><div><p><DateValue iso={d.current} long/></p><h1><T k="Bonjour"/> {first},</h1><span><T k={description}/></span><Link href={'/collaborateurs/'+d.employee.id}><T k={"Mon profil"}/> <ArrowRight size={15}/></Link></div><div className="home-personal-portrait"><EmployeeAvatar id={d.employee.id} name={String(d.user.user_metadata.display_name||d.employee.prenom+' '+d.employee.nom)} hasPhoto={!!d.employee.avatar_path} large/></div></header>;
}

export function HomeBalance({cp,rtt,collective=false}:{cp:number;rtt:number;collective?:boolean}){
 // CP and RTT are separate balances, not a percentage of an invented annual allowance.
 const total=cp+rtt;
 return <div className={'melina-balance-display'+(collective?' collective':'')}><div className="melina-balance-total"><CalendarDays size={22}/>{collective?<strong><T k="Soldes collectifs"/></strong>:<strong><NumberValue value={total}/></strong>}{!collective&&<span><T k="jours disponibles"/></span>}</div><dl><div><dt><span className="balance-dot"/><T k={"Congés payés"}/></dt><dd><NumberValue value={cp}/> <small><T k={"jours"}/></small></dd></div><div><dt><span className="balance-dot rtt"/><T k={"RTT"}/></dt><dd><NumberValue value={rtt}/> <small><T k={"jours"}/></small></dd></div></dl></div>;
}

export function HomeSession({title,date,subtitle,href}:{title:string;date:string;subtitle:string;href:string}){
 return <Link className="personal-row melina-session" href={href}><span className="melina-session-mark"><GraduationCap size={24}/></span><span><strong>{typeof title==='string'?<RuntimeLabelText k={title}/>:title}</strong><small><DateValue iso={date}/> · {subtitle}</small></span><ArrowRight size={16}/></Link>;
}

export function HomeTeam({d,people,absent}:{d:Data;people:Data['employees'];absent:number}){
 return <section className="panel melina-home-team"><div className="panel-heading"><h2><Users size={19}/> {<T k={d.rh?'Les équipes':'Mon équipe'}/>}</h2><Link href="/collaborateurs"><T k={"Annuaire"}/> <ArrowRight size={14}/></Link></div><div className="home-team-total"><strong><NumberValue value={people.length}/></strong><span><T k={"collaborateurs"}/><br/><T k={"dans votre périmètre"}/></span></div><div className="home-team-split"><span><strong>{new Set(people.map(e=>e.service)).size}</strong> <T k={"services"}/></span><Link href="/gta/planning"><strong>{absent}</strong> <T k={"absents aujourd’hui"}/> <ArrowRight size={13}/></Link></div></section>;
}
