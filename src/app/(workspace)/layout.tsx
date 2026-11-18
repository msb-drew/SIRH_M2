import {actifUnreadCount} from '@/lib/actif-data';
import {actifEnabled,productName} from '@/lib/actif';
import {isReadOnlyPreview} from '@/lib/preview';
import {identity} from '@/lib/auth';
import {logout} from '@/app/actions';
import {nameOf} from '@/lib/types';
import {V3Navigation} from '@/components/v3-navigation';
import {ShieldCheck} from 'lucide-react';
import {hrRequestsEnabled,unreadHRCount} from '@/lib/hr-requests';
export default async function Workspace({children}:{children:React.ReactNode}){
 const {employee,user}=await identity();
 const display=user.email==='marie.suzanne@example.test'&&employee.role==='RH_ADMIN'?'MARIE-SUZANNE BOKASSA':String(user.user_metadata.display_name||nameOf(employee));
 const counts=await Promise.all([unreadHRCount(),actifUnreadCount()]);const unread=counts[0]+counts[1];
 return <div className="app-shell visual-2026 refonte-shell"><a className="skip" href="#contenu">Aller au contenu</a><V3Navigation actif={actifEnabled()} brand={productName()} role={employee.role} employeeId={employee.id} display={display} unreadCount={unread} hrRequests={hrRequestsEnabled()} logoutForm={<form action={logout}><button>Se déconnecter</button></form>}><div className="workspace"><main id="contenu" className="canvas">{isReadOnlyPreview()&&<p className="notice preview-banner"><ShieldCheck size={16}/><span>Prévisualisation en lecture seule · Vos données initiales sont préservées.</span></p>}{children}</main><footer className="footer">{productName()} · {employee.service} · Espace pédagogique</footer></div></V3Navigation></div>;
}
