import {T} from './i18n';
export function AbsenceStatus({status}:{status:string}){const tone:Record<string,string>={'En attente':'pending','Validée':'approved','Refusée':'rejected','Annulée':'cancelled'};return <span className={'gta-status gta-status-'+(tone[status]||'cancelled')}><T k={status}/></span>;}
