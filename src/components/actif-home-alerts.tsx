import {TrainingHomeAlerts,trainingHomeState} from './training-home-alerts';
import Link from 'next/link';
import {loadActif} from '@/lib/actif-data';
import type {Data} from '@/lib/data';
import {trainingObligations} from '@/lib/training-obligations';
import {shiftDay} from '@/lib/people-view';
import {T,DateValue} from './i18n';import {reviewDeadline} from '@/lib/performance';
export async function ActifHomeAlerts({d}:{d:Data}){
 const [training,reviews]=await Promise.all([loadActif('training'),loadActif('reviews')]);
 const obligations=trainingObligations(d.employee,d.courses,d.sessions,d.enrollments,training.actif_course_rules,training.actif_training_obligations,d.current).filter(o=>o.status!=='Réalisée');
 const campaigns=new Map(reviews.actif_campaigns.map(c=>[c.id,c])),pending=reviews.actif_reviews.filter(r=>r.status!=='Signé'&&(d.rh||(d.manager?r.manager_id===d.employee.id:r.employee_id===d.employee.id)));
 const due=(r:typeof pending[number])=>reviewDeadline(r,campaigns.get(r.campaign_id));
 const late=pending.filter(r=>due(r)&&due(r)<d.current),soon=pending.filter(r=>due(r)>=d.current&&due(r)<=shiftDay(d.current,4));
 const meetings=reviews.actif_reviews.filter(r=>r.employee_id===d.employee.id&&r.status!=='Signé'&&r.meeting_at&&r.meeting_at.slice(0,10)>=d.current&&r.meeting_at.slice(0,10)<=shiftDay(d.current,7)).sort((a,b)=>a.meeting_at.localeCompare(b.meeting_at));
 const formation=d.rh||d.manager?trainingHomeState(d):null;if(!meetings.length&&!obligations.length&&!late.length&&!soon.length&&!formation?.renewals.length&&!formation?.expired.length&&!formation?.pending.length)return null;
 return <section className="panel actif-home-alerts"><h2><T k="Vos échéances à suivre"/></h2><TrainingHomeAlerts d={d}/>{meetings.length>0&&<div><h3><T k="Mes entretiens dans les sept prochains jours"/></h3>{meetings.map(r=><Link className="personal-row" key={r.id} href={"/entretiens/mes-entretiens/"+r.id}><span>{campaigns.get(r.campaign_id)?.title}</span><DateValue iso={r.meeting_at} time/></Link>)}</div>}<div className="actif-home-alert-links">{obligations.length>0&&<Link href="/formation/obligatoires"><strong>{obligations.length}</strong><span><T k="Formation(s) obligatoire(s) à suivre ou renouveler"/></span></Link>}{late.length>0&&<Link href={d.rh||d.manager?'/entretiens/pilotage':'/entretiens/a-venir'}><strong>{late.length}</strong><span><T k="Entretien(s) en retard"/></span></Link>}{soon.length>0&&<Link href={d.rh||d.manager?'/entretiens/pilotage':'/entretiens/a-venir'}><strong>{soon.length}</strong><span><T k="Entretien(s) à échéance sous quatre jours"/></span></Link>}</div><p className="muted"><T k="Les alertes sont calculées sur les enregistrements de votre périmètre. Les renouvellements de formation sont signalés jusqu’à 90 jours avant échéance."/></p></section>;
}
