import {holidays} from './calendar';
import {validDate} from './adp';
export const planningPresenceKinds=['ON'] as const;
export const planningAbsenceKinds=['CP','RTT','Maladie','Absence non rémunérée','Autre'] as const;
export const planningActivityKinds=['Télétravail','Mission','IRP','Formation','École','Travail de nuit','Astreinte'] as const;
export const planningSelectableKinds=[...planningPresenceKinds,...planningAbsenceKinds,...planningActivityKinds];
/** A non-working weekday (part time, outside contract) is not a public holiday. */
export function isPlanningRestDay(day:string){if(!validDate(day))return false;const weekday=new Date(day+'T12:00Z').getUTCDay();return weekday===0||weekday===6||holidays(Number(day.slice(0,4))).has(day);}
export function assertPlanningKind(kind:string,day:string){
 if(!validDate(day))throw Error('Date invalide.');
 if(kind==='OFF')throw Error('Le motif OFF n’est plus proposé. Les anciennes saisies restent conservées.');
 if(kind==='Repos / Férié'||kind==='Repos / férié'){if(!isPlanningRestDay(day))throw Error('Repos / Férié est réservé aux week-ends et jours fériés.');throw Error('Les repos et jours fériés sont affichés par le calendrier, sans nouvelle saisie.');}
 if(!planningSelectableKinds.includes(kind as typeof planningSelectableKinds[number]))throw Error('Motif de planning non autorisé.');
}
