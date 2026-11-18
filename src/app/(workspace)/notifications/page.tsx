import Link from 'next/link';
import {loadData} from '@/lib/data';
import {dateFR} from '@/lib/types';
import {hrNotifications,hrRequestsEnabled} from '@/lib/hr-requests';
import {openHRNotification} from '@/app/hr-actions';
import {HRHeading} from '@/components/hr-requests';
import {actifNotifications,actifUnreadCount} from '@/lib/actif-data';import {actifEnabled} from '@/lib/actif';import {openActifNotification} from '@/app/actif-actions';
export const metadata={title:'Notifications'};
export default async function Notifications(){
 const [d,hr,extra,extraUnread]=await Promise.all([loadData('gta'),hrRequestsEnabled()?hrNotifications():Promise.resolve([]),actifNotifications(),actifUnreadCount()]);const unread=hr.filter(n=>!n.read_at).length+extraUnread;
 const extraSection=actifEnabled()&&<section className="panel"><h2>Formation, entretiens et parcours</h2>{extra.map(n=><article className={'hr-notification '+(!n.read_at?'unread':'')} key={n.id}><div><span className="badge">{n.read_at?'Lue':'Non lue'}</span><p>{n.message}</p><time dateTime={n.created_at}>{dateFR(n.created_at)}</time></div><form action={openActifNotification}><input type="hidden" name="id" value={n.id}/><button>Consulter →</button></form></article>)}{!extra.length&&<p>Aucune notification dans votre espace actif.</p>}{extra.length===200&&<p>Les 200 notifications les plus récentes sont affichées.</p>}</section>;
 return <><HRHeading title="Notifications" back="/tableau-de-bord" description={`${unread} notification(s) RH non lue(s). L’état de lecture est propre à votre compte.`}/>{extraSection}<section className="panel"><h2>Mes démarches RH</h2>{hr.map(n=><article className={'hr-notification '+(!n.read_at?'unread':'')} key={n.id}><div><span className="badge">{n.read_at?'Lue':'Non lue'}</span><p>{n.message}</p><time dateTime={n.created_at}>{dateFR(n.created_at)}</time></div><form action={openHRNotification}><input type="hidden" name="id" value={n.id}/><button>Ouvrir la demande →</button></form></article>)}{!hr.length&&<p>Aucune notification de demande RH.</p>}</section><section className="panel"><h2>Justificatifs d’absence</h2><p>Ces alertes ne diffusent aucun contenu confidentiel.</p>{d.notifications.map(n=><article className="hr-notification" key={n.id}><div><p>{n.message}</p><small>{dateFR(n.created_at)}</small></div><Link href={'/gta/demandes/'+n.absence_id}>Consulter la demande →</Link></article>)}{!d.notifications.length&&<p>Aucune alerte d’absence dans votre périmètre.</p>}</section></>;
}
