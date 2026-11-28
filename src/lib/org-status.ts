import {validDate} from './adp';
/** Display-only employment state from existing contract dates; no status is invented. */
export function orgEmploymentStatus(hired:unknown,ended:unknown,today:string){
 if(typeof hired!=='string'||!validDate(hired))return 'Non renseigné';
 if(hired>today)return 'À venir';
 if(typeof ended==='string'&&validDate(ended)&&ended<today)return 'Sorti';
 return 'Actif';
}
