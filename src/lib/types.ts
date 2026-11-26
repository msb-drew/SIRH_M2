export type Role='RH_ADMIN'|'MANAGER'|'COLLABORATEUR';
export type Employee={id:number;nom:string;prenom:string;email:string;login_email:string;service:string;poste:string;contrat:string;manager_id:number|null;role:Role;details:Record<string,string>;cp_initial:number;rtt_initial:number;schedule:number[];avatar_path?:string|null;created_at?:string};
export type Row=Record<string,any>;
export const nameOf=(e?:Row)=>e?`${e.prenom} ${e.nom}`:'—';
export const money=(n:number)=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n);
export const num=(n:number)=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(n);
export const dateFR=(s?:string)=>s?new Date(s.slice(0,10)+'T12:00:00Z').toLocaleDateString('fr-FR'):'—';
