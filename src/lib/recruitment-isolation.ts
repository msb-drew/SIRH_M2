import type {Row,Employee} from './types';
// Isolation réversible autorisée le 26/11/2026. Aucun effacement ni filtre par mot-clé.
// Seule la version contenant ce fichier applique l'isolation ; les anciennes Preview restent inchangées.
const jobs=new Set(['3b2ae130-fd6f-4cb3-8b5e-401a5700ed35','741e2a20-1732-45a0-b6bd-af0fb883d6b5','ba55e1ff-4b56-4c50-86b1-4e6459692162','0b452fab-7bfa-4ea3-a557-48435681e671']);
const applications=new Set(['62442182-89ce-4813-ab15-1eff21f0b238','495bf6a3-056f-4777-8255-fd37a97caf57','a13edff0-75e3-411a-a24f-6697ff7c0c03','0b69be59-73ee-499b-91f7-423169ac0dfe','ba40b5b6-0e75-48f8-92fd-0c559b72d736']);
const candidates=new Set(['d70f477d-96a0-4cab-b8eb-e0df86b31200','078fd171-799d-47a6-92e9-d1ba259972f2','f2fc1dd0-3c53-4cdd-aecf-13b2d271a935','a5039b40-a62d-4b23-913c-5c2de03f8fb1','38307d07-6691-4a28-8cc3-f067678e2878']);
const requests=new Set(['309809eb-ad6b-4dc1-a5bf-c6664528f2cf','585eb585-bd31-413d-8f76-ed2c4e66b3ae','01308f77-2438-4b37-8332-0156d34266fd','af74830d-6d97-4ea5-ad2c-cba10694f0cf']);
export const recruitmentIsolation={jobs,applications,candidates,requests};
export function recruitmentStaff(employees:Employee[],kept:number[]=[]){return employees.filter(e=>e.id!==99901||kept.includes(e.id))}
export function isolateRecruitmentRows(table:string,rows:Row[]):Row[]{
 if(table==='actif_job_alerts')return rows.filter(r=>r.id!=='78743f39-87c5-4474-bd24-a2398a9a7feb');
 if(table==='jobs')return rows.filter(r=>!jobs.has(r.id));
 if(table==='candidates'||table==='candidate_retention'||table==='referrals')return rows.filter(r=>!candidates.has(table==='candidates'?r.id:r.candidate_id));
 if(table==='applications')return rows.filter(r=>!applications.has(r.id)&&!jobs.has(r.job_id)&&!candidates.has(r.candidate_id));
 if(['application_events','interviews','onboarding'].includes(table))return rows.filter(r=>!applications.has(r.application_id));
 if(table==='documents')return rows.filter(r=>!candidates.has(r.candidate_id));
 if(table==='actif_internal_applications')return rows.filter(r=>!requests.has(r.id)&&!jobs.has(r.job_id)&&!applications.has(r.application_id));
 if(table==='actif_recruitment_documents')return rows.filter(r=>!requests.has(r.request_id));
 if(table==='message_history')return rows.filter(r=>!applications.has(r.application_id)&&!candidates.has(r.candidate_id));
 if(table==='job_requests')return rows.filter(r=>!jobs.has(r.job_id));
 if(table==='actif_notifications')return rows.filter(r=>!isIsolatedRecruitmentLink(String(r.href||'')+' '+String(r.event_key||'')));
 return rows;
}
export function isIsolatedRecruitmentLink(href:string){return [...jobs,...applications,...requests,...candidates].some(id=>href.includes(id));}
