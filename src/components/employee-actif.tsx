import {identity} from '@/lib/auth';
import {loadActif} from '@/lib/actif-data';
import {isReadOnlyPreview} from '@/lib/preview';
import type {Data} from '@/lib/data';
import {T} from './i18n';
import {ActifForm,AText} from './actif-common';
import {SubmitButton} from './submit-button';
import {ObjectiveCard,ReviewList} from './reviews';import {ReviewHistoryComparison} from './review-history-comparison';
export async function EmployeeOrigin({id}:{id:number}){
 const {client,employee}=await identity(),origin=await client.from('actif_people_origins').select('source').eq('employee_id',id).maybeSingle();
 if(origin.error)throw Error('La provenance de ce dossier ne peut pas être vérifiée.');
 const manual=origin.data?.source==='Manuel';let hasAccount=true;
 const target=employee.role==='RH_ADMIN'?await client.rpc('employee_snapshot').eq('id',id).maybeSingle():null;
 if(target?.error)throw Error('Le dossier ne peut pas être vérifié.');
 const targetEmployee=target?.data as {service?:string;role?:string}|null;
 const eligible=employee.role==='RH_ADMIN'&&id!==employee.id&&String(targetEmployee?.service||'').trim().toUpperCase()==='RH'&&targetEmployee?.role!=='RH_ADMIN';
 if(!origin.data&&!eligible)return null;
 if((manual||eligible)&&employee.role==='RH_ADMIN'){const account=await client.from('accounts').select('user_id').eq('employee_id',id);if(account.error)throw Error('Le rattachement du compte ne peut pas être vérifié.');hasAccount=!!account.data.length;}
 return <section className="panel">{origin.data&&<><p className="badge"><T k={manual?'Dossier créé manuellement':'Dossier de démonstration fictif'}/></p><p><T k="Ce dossier est distinct du fichier CSV pédagogique d’origine."/></p></>}{manual&&employee.role==='RH_ADMIN'&&!hasAccount&&!isReadOnlyPreview()&&<details><summary><T k="Inviter individuellement ce salarié"/></summary><p><T k="Créez une invitation privée pour l’adresse de test du dossier. Remettez le fichier uniquement à cette personne ; elle choisira son mot de passe."/></p><form action="/api/invitations" method="post" className="hr-form"><input type="hidden" name="employee_id" value={id}/><label className="actif-check"><input type="checkbox" name="confirmed" value="yes" required/><T k="J’ai vérifié l’identité, l’adresse et le profil de ce dossier de test."/></label><SubmitButton><T k="Créer et télécharger l’invitation"/></SubmitButton></form></details>}{manual&&hasAccount&&employee.role==='RH_ADMIN'&&<p><T k="Un compte est déjà rattaché à ce dossier. Son mot de passe reste personnel."/></p>}{eligible&&hasAccount&&!isReadOnlyPreview()&&<details><summary><T k="Valider une attribution de profil RH"/></summary><p><T k="Le service RH ne donne aucun droit automatiquement. Vérifiez les habilitations existantes avant toute attribution."/></p><ActifForm operation="grant_rh" back={"/collaborateurs/"+id}><input type="hidden" name="employee_id" value={id}/><AText label="Justification RH" name="reason" required/><label className="actif-check"><input type="checkbox" name="confirmed" value="yes" required/><T k="Je confirme l’appartenance au service RH et l’autorisation d’attribuer ce profil."/></label><SubmitButton><T k="Confirmer l’attribution RH"/></SubmitButton></ActifForm></details>}</section>;
}
export async function EmployeeReviews({d,id}:{d:Data;id:number}){
 const a=await loadActif('reviews'),reviews=a.actif_reviews.filter(r=>r.employee_id===id),reviewIds=new Set(reviews.map(r=>r.id)),goals=a.actif_objectives.filter(g=>g.active&&reviewIds.has(g.review_id)),own=id===d.employee.id,back='/collaborateurs/'+id+'?onglet=objectifs';
 const scoped={...a,actif_reviews:reviews};
 return <><ReviewHistoryComparison a={a} employeeId={id}/><section className="panel"><h2><T k="Objectifs du collaborateur"/></h2>{goals.slice(0,50).map(o=>{const review=reviews.find(r=>r.id===o.review_id);return <ObjectiveCard key={o.id} o={o} own={own} editable={own&&['Soumis','Signé'].includes(review!.status)||!own&&review?.manager_id===d.employee.id&&(d.manager||d.rh)} back={back}/>})}{!goals.length&&<p><T k="Aucun objectif actif enregistré dans votre périmètre."/></p>}{goals.length>50&&<p><T k="Les 50 premiers objectifs sont affichés. Consultez les entretiens pour retrouver l’ensemble du suivi."/></p>}</section><ReviewList d={d} a={scoped} view={own?'mes-entretiens':'equipe'} p={{}}/></>;
}
