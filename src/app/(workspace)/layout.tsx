import { isReadOnlyPreview } from '@/lib/preview';
import {NavLink} from '@/components/nav-link';
import Link from 'next/link';
import { identity } from '@/lib/auth';
import { logout } from '@/app/actions';
import { LayoutDashboard,Users,CalendarDays,Wallet,GraduationCap,BriefcaseBusiness,FolderClosed,Settings,Upload,LogOut,Search,HelpCircle,Bell,ChevronDown,UserRound,ShieldCheck } from 'lucide-react';
import { nameOf } from '@/lib/types';
import {BrandMark} from '@/components/visual-system';
import {WorkspaceMenu} from '@/components/workspace-menu';
const nav=[['/tableau-de-bord','Accueil',LayoutDashboard],['/collaborateurs','Collaborateurs',Users],['/gta','Temps et absences',CalendarDays],['/evp','Variables de paie',Wallet],['/formation','Formation',GraduationCap],['/recrutement','Recrutement',BriefcaseBusiness],['/administration','Administration',FolderClosed]] as const;
export default async function Workspace({children}:{children:React.ReactNode}){
 const {employee,user}=await identity(),display=String(user.user_metadata.display_name||nameOf(employee)),initials=display.split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join('');
 return <div className="app-shell visual-2026"><a className="skip" href="#contenu">Aller au contenu</a>
  <aside className="sidebar"><Link href="/tableau-de-bord" className="brand"><BrandMark/><span>SIRH <b>M2</b></span></Link>
   <WorkspaceMenu>{nav.map(([href,label,Icon],i)=><span className="nav-item-group" key={href}><NavLink href={href} excludePath={href==='/collaborateurs'?'/collaborateurs/'+employee.id:undefined}><Icon size={19} strokeWidth={1.7} aria-hidden="true"/>{label}</NavLink>{i===0&&<NavLink href={'/collaborateurs/'+employee.id}><UserRound size={19} aria-hidden="true"/>Mon espace</NavLink>}</span>)}{employee.role==='RH_ADMIN'&&<><div className="nav-label">Pilotage</div><NavLink href="/import"><Upload size={18} aria-hidden="true"/>Importer le CSV</NavLink><NavLink href="/acces"><Users size={18} aria-hidden="true"/>Accès collaborateurs</NavLink><NavLink href="/parametres"><Settings size={18} aria-hidden="true"/>Paramètres et audit</NavLink></>}</WorkspaceMenu>
   <div className="sidebar-support"><Link href="/aide"><HelpCircle size={19}/>Aide et support</Link></div>
   <div className="profile"><span className="avatar">{initials}</span><div><strong>{display}</strong><small>{employee.role==='RH_ADMIN'?'Administration RH':employee.role==='MANAGER'?'Manager':'Collaborateur'}</small></div><form action={logout}><button aria-label="Se déconnecter" className="icon-button"><LogOut size={17}/></button></form></div>
  </aside>
  <div className="workspace"><header className="topbar"><form action="/collaborateurs" method="get" className="global-search"><Search size={20} aria-hidden="true"/><label className="sr-only" htmlFor="global-search">Rechercher un collaborateur</label><input id="global-search" name="q" type="search" placeholder="Rechercher un collaborateur…"/><button>Rechercher</button></form><div className="topbar-tools"><Link href="/gta?vue=demandes" className="notification-link" aria-label="Consulter les demandes en attente"><Bell size={22}/></Link><details className="account-menu"><summary><span className="avatar">{initials}</span><ChevronDown size={16}/><span className="sr-only">Menu du compte</span></summary><div><strong>{display}</strong><Link href={'/collaborateurs/'+employee.id}>Mon dossier</Link><Link href="/aide">Aide et support</Link><form action={logout}><button>Se déconnecter</button></form></div></details></div></header>
  <main id="contenu" className="canvas">{isReadOnlyPreview()&&<p className="notice preview-banner"><ShieldCheck size={15}/><span>Prévisualisation en lecture seule · Vos données initiales sont préservées.</span></p>}{children}</main><footer className="footer">SIRH M2 · {employee.service}</footer></div>
 </div>;
}
