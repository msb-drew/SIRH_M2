
import {supportNotifications,supportUnreadCount} from '@/lib/support-data';
import {SupportNotifications} from '@/components/support-screens';
import {DateValue} from '@/components/i18n';

import {T} from '@/components/i18n';
import Link from 'next/link';
import {loadData} from '@/lib/data';
import {dateFR} from '@/lib/types';
import {hrNotifications,hrRequestsEnabled} from '@/lib/hr-requests';
import {openHRNotification} from '@/app/hr-actions';
import {HRHeading} from '@/components/hr-requests';
import {actifNotifications,actifUnreadCount} from '@/lib/actif-data';import {actifEnabled} from '@/lib/actif';import {openActifNotification} from '@/app/actif-actions';
export const metadata={title:'Notifications'};
export default async function Notifications(){
 const [d,hr,extra,extraUnread,support,supportUnread]=await Promise.all([loadData('gta'),hrRequestsEnabled()?hrNotifications():Promise.resolve([]),actifNotifications(),actifUnreadCount(),supportNotifications(),supportUnreadCount()]);const unread=hr.filter(n=>!n.read_at).length+extraUnread+supportUnread;
 const extraSection=actifEnabled()&&<section className="panel"><h2><T k={"Formation, entretiens et parcours"}/></h2>{extra.map(n=><article className={'hr-notification '+(!n.read_at?'unread':'')} key={n.id}><div><span className="badge">{n.read_at?<T k={"Lue"}/>:<T k={"Non lue"}/>}</span><p><T k={n.message}/></p><time dateTime={n.created_at}>{<DateValue iso={n.created_at}/>}</time></div><form action={openActifNotification}><input type="hidden" name="id" value={n.id}/><button><T k={"Consulter →"}/></button></form></article>)}{!extra.length&&<p><T k={"Aucune notification dans votre espace actif."}/></p>}{extra.length===200&&<p><T k={"Les 200 notifications les plus récentes sont affichées."}/></p>}</section>;
 return <><HRHeading title="Notifications" back="/tableau-de-bord" description={`${unread} notification(s) RH non lue(s). L’état de lecture est propre à votre compte.`}/><SupportNotifications notifications={support}/>{extraSection}<section className="panel"><h2><T k={"Mes démarches RH"}/></h2>{hr.map(n=><article className={'hr-notification '+(!n.read_at?'unread':'')} key={n.id}><div><span className="badge">{n.read_at?<T k={"Lue"}/>:<T k={"Non lue"}/>}</span><p><T k={n.message}/></p><time dateTime={n.created_at}>{<DateValue iso={n.created_at}/>}</time></div><form action={openHRNotification}><input type="hidden" name="id" value={n.id}/><button><T k={"Ouvrir la demande →"}/></button></form></article>)}{!hr.length&&<p><T k={"Aucune notification de demande RH."}/></p>}</section><section className="panel"><h2><T k={"Justificatifs d’absence"}/></h2><p><T k={"Ces alertes ne diffusent aucun contenu confidentiel."}/></p>{d.notifications.map(n=><article className="hr-notification" key={n.id}><div><p><T k={n.message}/></p><small>{<DateValue iso={n.created_at}/>}</small></div><Link href={'/gta/demandes/'+n.absence_id}><T k={"Consulter la demande →"}/></Link></article>)}{!d.notifications.length&&<p><T k={"Aucune alerte d’absence dans votre périmètre."}/></p>}</section></>;
}
