'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {Menu,Search,X,ChevronRight,UserRound} from 'lucide-react';
import type {Role} from '@/lib/types';
import {BrandMark} from './visual-system';
const groups=[
 {title:'Accueil',items:[['Vue d’ensemble','/tableau-de-bord']]},
 {title:'Collaborateurs',items:[['Dossiers salariés','/collaborateurs'],['Organigramme','/collaborateurs?vue=organigramme']]},
 {title:'Temps et absences',items:[['Planning','/gta'],['Demandes à valider','/gta?vue=demandes'],['Mes compteurs','/gta?vue=compteurs'],['Préparation de la paie','/gta?vue=paie']]},
 {title:'Formation',items:[['Catalogue et sessions','/formation'],['Demandes d’inscription','/formation?vue=gestion'],['Habilitations','/formation?vue=habilitations'],['Bilan formation','/formation?vue=bilan']]},
 {title:'Recrutement',items:[['Offres et candidatures','/recrutement'],['Entretiens','/recrutement?vue=entretiens']]},
 {title:'Administration',items:[['Documents et visites médicales','/administration']]},
 {title:'Pilotage RH',rh:true,items:[['Accès collaborateurs','/acces'],['Import CSV','/import'],['Paramètres et audit','/parametres']]},
];
const normal=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function V3Navigation({role,employeeId,display,logoutForm}:{role:Role;employeeId:number;display:string;logoutForm:React.ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),[query,setQuery]=useState(''),[keep,setKeep]=useState(false);
 const visible=groups.filter(g=>!g.rh||role==='RH_ADMIN').map(g=>({...g,items:g.items.filter(([label])=>!(label==='Préparation de la paie'&&role!=='RH_ADMIN')&&normal(g.title+' '+label).includes(normal(query)))})).filter(g=>g.items.length);
 return <header className="v3-topbar"><button className="v3-menu-button" onClick={()=>dialog.current?.showModal()} aria-haspopup="dialog"><Menu size={20}/>Menu</button><Link href="/tableau-de-bord" className="brand"><BrandMark/><span>SIRH <b>M2</b></span></Link><span className="v3-scope">{role==='RH_ADMIN'?'Administration RH':role==='MANAGER'?'Espace Manager':'Mon espace personnel'}</span><form action="/collaborateurs" className="v3-search"><Search size={18}/><label className="sr-only" htmlFor="v3-search">Rechercher un collaborateur</label><input id="v3-search" name="q" placeholder="Nom, poste, service…"/><button>Rechercher</button></form><Link className="v3-notifications" href="/notifications">Notifications</Link><details className="v3-account"><summary><UserRound size={18}/><span>{display}</span></summary><div>{employeeId>0&&<Link href={'/collaborateurs/'+employeeId}>Mon espace personnel</Link>}<Link href='/choisir-profil'>Changer d’espace</Link><Link href="/aide">Aide et support</Link>{logoutForm}</div></details>
 <dialog ref={dialog} className="v3-menu" aria-label="Menu des espaces SIRH"><div className="panel-heading"><h2>Vos espaces de travail</h2><button aria-label="Fermer le menu" onClick={()=>dialog.current?.close()}><X size={20}/></button></div><label className="v3-menu-search"><Search size={19}/><span className="sr-only">Rechercher une page ou une fonctionnalité</span><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher : organigramme, habilitations, planning…"/></label><label className="checkbox v3-pin"><input type="checkbox" checked={keep} onChange={e=>setKeep(e.target.checked)}/>Garder le menu ouvert après sélection</label><nav className="v3-menu-groups" aria-label="Navigation principale">{visible.map(g=><section key={g.title}><h3>{g.title}</h3>{g.items.map(([label,href])=><Link href={href} key={href} onClick={()=>{if(!keep)dialog.current?.close()}}>{label}<ChevronRight size={15}/></Link>)}</section>)}{!visible.length&&<p>Aucune page ne correspond à cette recherche dans votre périmètre.</p>}</nav></dialog></header>;
}
