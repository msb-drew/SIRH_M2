import {PDFDocument} from 'pdf-lib';
import {tableReportPDF,appendReportTables} from '@/lib/table-report-pdf';
import {exportPresentation} from '@/lib/export-presentation';
import {formationReportPDF,formationReport} from '@/lib/formation-report-pdf';
import {trainingBreakdown} from '@/lib/training-breakdown';
import {trainingExportOptions} from '@/lib/training-export';
import {NextRequest} from 'next/server';import {loadData} from '@/lib/data';
import {trainingView} from '@/lib/training-v3';import {nameOf} from '@/lib/types';import {reportPDF} from '@/lib/pdf';
import {qualificationRows} from '@/lib/people-view';
export async function GET(req:NextRequest){
 const d=await loadData('formation'),p=Object.fromEntries(req.nextUrl.searchParams),{filters,filetype}=trainingExportOptions(p);if(p.kind==='bilan'&&!d.rh&&!d.manager)return new Response('Accès refusé',{status:403});if(p.kind==='bilan'&&!filters.annee)filters.annee=d.current.slice(0,4);const v=['bilan','indicateurs'].includes(p.kind)?formationReport(d,filters).view:trainingView(d,filters);let rows:unknown[][]=[],title='Indicateurs de formation';
 if(p.kind==='sessions'){title='Sessions de formation';rows=[['Formation','Date','Capacité totale'],...v.sessions.map(s=>[d.courses.find(c=>c.id===s.course_id)?.title,s.date,s.capacity])];}
 else if(p.kind==='demandes'){title='Demandes de formation';rows=[['Collaborateur','Formation','Date','Statut'],...v.enrollments.map(e=>{const s=d.sessions.find(s=>s.id===e.session_id);return[nameOf(d.by.get(e.employee_id)),d.courses.find(c=>c.id===s?.course_id)?.title,s?.date,e.status]})];}
 else if(p.kind==='indicateurs')rows=[['Indicateur','Valeur'],['Formations disponibles',v.kpi.available],['Formations réalisées',v.kpi.completed],['Heures suivies',v.kpi.hours],['Budget engagé indicatif EUR',v.kpi.budget],['Salariés formés',v.kpi.trained],['Taux d’accès %',v.kpi.access],['Demandes en attente',v.kpi.pending],['Habilitations à suivre',qualificationRows({...d,employees:v.employees}).filter(q=>q.status==='Expirée'||q.status==='À renouveler').length]];
 else if(p.kind==='bilan'){title='Bilan annuel de formation';const b=trainingBreakdown({...d,enrollments:v.enrollments,sessions:v.sessions,courses:v.courses});rows=[['Indicateur','Valeur'],['Formations réalisées',v.kpi.completed],['Heures suivies',v.kpi.hours],['Budget engagé indicatif EUR',v.kpi.budget],['Salariés formés',v.kpi.trained],['Taux d’accès %',Number(v.kpi.access.toFixed(2))],['Population autorisée',v.employees.length],['Demandes en attente',v.kpi.pending],['Répartition','Participations suivies'],...b.domains.map(([k,n])=>['Domaine : '+k,n]),...b.services.map(([k,n])=>['Service : '+k,n]),...b.contracts.map(([k,n])=>['Contrat : '+k,n])];}
 else return new Response('Export inconnu',{status:400});
 const headers={'Cache-Control':'private, no-store','Content-Disposition':`attachment; filename="formation-${p.kind}.${filetype==='pdf'?'pdf':'csv'}"`};
 if(filetype==='pdf'){
 const detail=await tableReportPDF(title,`Périmètre autorisé · ${p.annee||'Toutes les années'} · ${p.service||'Tous les services'} · ${p.q||''}`,[{key:p.kind,name:title,headers:rows[0].map(String),rows:rows.slice(1).map(r=>r.map(v=>typeof v==='number'?v:v==null?null:String(v)))}],exportPresentation(p.presentation),p.kind==='bilan');
 let bytes=detail;
 if(p.kind==='bilan'&&exportPresentation(p.presentation)==='styled'){bytes=await appendReportTables(await formationReportPDF(d,filters),detail);}
 return new Response(Buffer.from(bytes),{headers:{...headers,'Content-Type':'application/pdf'}});
 }

 const cell=(v:unknown)=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';return new Response('\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),{headers:{...headers,'Content-Type':'text/csv; charset=utf-8'}});
}
