import {holidays} from './calendar';
export type PlanningPresencePeriod={employee_id:number;from_date:string;to_date:string;schedule:number[];hours_per_day:number;source_reference:string};
export const planningPeriodsEnabled=()=>process.env.SIRH_PLANNING_PERIODS_ENABLED==='true'&&process.env.NEXT_PUBLIC_SUPABASE_URL==='https://edlhjlnxtmagrsogoppa.supabase.co';
/** A stored planning period is a schedule, never evidence of actual attendance. */
export function plannedPresence(periods:PlanningPresencePeriod[],day:string){
 if(holidays(Number(day.slice(0,4))).has(day))return undefined;
 const weekday=new Date(day+'T12:00Z').getUTCDay()||7;
 return periods.find(p=>p.from_date<=day&&p.to_date>=day&&p.schedule.includes(weekday));
}

export function planningWithinContract(day:string,details:Record<string,string>){return (!details.date_embauche||details.date_embauche<=day)&&(!details.date_fin_contrat||details.date_fin_contrat>=day)}
