
import {AIWorkProvider} from '@/components/ai-work-context';
import {ModuleNavigation} from '@/components/module-navigation';
import {T} from '@/components/i18n';
import {supportEnabled,supportUnreadCount} from '@/lib/support-data';
import {actifUnreadCount} from '@/lib/actif-data';
import {actifEnabled,productName} from '@/lib/actif';
import {isReadOnlyPreview} from '@/lib/preview';
import {identity} from '@/lib/auth';
import {logout} from '@/app/actions';
import {nameOf} from '@/lib/types';
import {V3Navigation} from '@/components/v3-navigation';
import {ShieldCheck} from 'lucide-react';import {NoriaAssistant} from '@/components/noria-assistant';
import {hrRequestsEnabled,unreadHRCount} from '@/lib/hr-requests';
export default async function Workspace({children}:{children:React.ReactNode}){
 const {employee,user,client}=await identity();
 const display=user.email==='marie.suzanne@example.test'&&employee.role==='RH_ADMIN'?'MARIE-SUZANNE BOKASSA':String(user.user_metadata.display_name||nameOf(employee));
 const [counts,profiles]=await Promise.all([Promise.all([unreadHRCount(),actifUnreadCount(),supportUnreadCount()]),actifEnabled()?client.rpc("available_profiles"):Promise.resolve({data:null,error:null})]);if(profiles.error)throw Error("Les profils disponibles ne peuvent pas être vérifiés.");const unread=counts[0]+counts[1]+counts[2],canSwitchProfile=!actifEnabled()||(profiles.data?.length||0)>1;
 return <div className="app-shell visual-2026 refonte-shell"><a className="skip" href="#contenu"><T k={"Aller au contenu"}/></a><AIWorkProvider key={user.id+':'+employee.role}><V3Navigation canSwitchProfile={canSwitchProfile} actif={actifEnabled()} support={supportEnabled()} brand={productName()} role={employee.role} employeeId={employee.id} display={display} unreadCount={unread} hrRequests={hrRequestsEnabled()} logoutForm={<form action={logout}><button><T k={"Se déconnecter"}/></button></form>}><div className="workspace"><main id="contenu" className="canvas">{isReadOnlyPreview()&&<p className="notice preview-banner"><ShieldCheck size={16}/><span><T k={"Prévisualisation en lecture seule · Vos données initiales sont préservées."}/></span></p>}{actifEnabled()&&<ModuleNavigation role={employee.role} employeeId={employee.id}/>} {children}</main><footer className="footer">{productName()} · {employee.service} <span className="environment-footer"><T k={"· Espace pédagogique"}/></span></footer></div></V3Navigation>{actifEnabled()&&<NoriaAssistant key={user.id+':'+employee.role} role={employee.role} firstName={display.split(' ')[0]}/>}</AIWorkProvider></div>;
}
