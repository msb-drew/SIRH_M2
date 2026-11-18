import {loadData} from '@/lib/data';
export async function GET(){
 const d=await loadData('recrutement');
 if(!d.rh||!d.v3)return new Response('Accès réservé aux RH de démonstration',{status:403});
 const expired=d.candidate_retention.filter(r=>r.expires_at<=d.current);
 const ids=new Set(expired.map(r=>r.candidate_id));
 const applications=d.applications.filter(a=>ids.has(a.candidate_id)), appIds=new Set(applications.map(a=>a.id));
 const result={created_at:new Date().toISOString(),environment:'SIRH_M2_V3_DEMO',action:'CONTRÔLE UNIQUEMENT — aucune suppression',criteria:{date:d.current,rule:'Échéance de conservation atteinte',retention_months:d.settings[0]?.retention_months},required_before_deletion:['Vérifier le consentement, le dernier contact et les motifs de conservation','Conserver cette sauvegarde dans un espace privé','Faire valider explicitement la liste nominative et les pièces liées','Vérifier séparément les fichiers privés et les obligations de conservation'],retention:expired,candidates:d.candidates.filter(c=>ids.has(c.id)),applications,history:d.application_events.filter(e=>appIds.has(e.application_id)),interviews:d.interviews.filter(i=>appIds.has(i.application_id)),messages:d.message_history.filter(m=>ids.has(m.candidate_id)),referrals:d.referrals.filter(r=>ids.has(r.candidate_id))};
 return Response.json(result,{headers:{'Cache-Control':'private, no-store','Content-Disposition':'attachment; filename="vivier-controle-avant-purge.json"'}});
}
