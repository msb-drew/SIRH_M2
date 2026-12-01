import {tableReportPDF} from '@/lib/table-report-pdf';
import {exportPresentation} from '@/lib/export-presentation';
import {NextRequest} from 'next/server';
import {identity} from '@/lib/auth';
import {requireSupport,supportTickets,supportCatalog} from '@/lib/support-data';
import {supportKpis,supportDuration} from '@/lib/support';
import {reportPDF} from '@/lib/pdf';
export async function GET(req:NextRequest){
 requireSupport();const {employee}=await identity();if(employee.role!=='RH_ADMIN')return new Response('Export réservé aux RH',{status:403});
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Paris'}),from=req.nextUrl.searchParams.get('from')||today.slice(0,4)+'-01-01',to=req.nextUrl.searchParams.get('to')||today;
 const [tickets,catalog]=await Promise.all([supportTickets(),supportCatalog()]);let k;try{k=supportKpis(tickets,catalog,from,to)}catch{return new Response('Période invalide (un an maximum).',{status:400})}
 const rows:(string|number|null)[][]=[['Indicateur','Valeur','Unité / dénominateur'],['Période de création',from+' / '+to,'jours UTC, dates incluses'],['Total tickets',k.total,'tickets'],['Ouverts',k.open,'hors Résolu et Fermé'],['Résolus / fermés',k.resolved,'tickets avec date de résolution'],['En attente',k.waiting,'En attente du collaborateur'],['Réouverts',k.reopened,'tickets réouverts au moins une fois'],['Épisodes de réouverture',k.reopenEpisodes,'épisodes'],['Première réponse moyenne',k.firstResponseHours,'heures calendaires / '+k.firstResponseSample+' tickets'],['Résolution moyenne',k.resolutionHours,'heures calendaires / '+k.resolutionSample+' tickets'],['MÉTHODE','Cohorte des tickets créés pendant la période, état actuel ; attentes incluses.','Les absences de délai ne sont pas converties en zéro.'],['MÉTHODE RÉPONSE','Premier message d’un intervenant habilité distinct du demandeur.','Les changements de statut ne sont pas des réponses.'],['MÉTHODE RÉSOLUTION','Dernière résolution des tickets actuellement Résolu ou Fermé.','Une réouverture suspend ce calcul jusqu’à une nouvelle résolution.'],['MÉTHODE RÉPARTITION','Catégories et motifs actuels, après éventuelle requalification.',''],...k.categories.map(c=>['Catégorie : '+c.label,c.count,'tickets']),...k.categories.map(c=>['Résolution : '+c.label,c.resolutionHours,'heures calendaires']),...k.months.map(m=>['Mois : '+m.month,m.count,'tickets']),...k.recurring.map(s=>['Motif : '+s.category+' / '+s.label,s.count,'tickets'])];
 const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'};
 if(req.nextUrl.searchParams.get('format')==='pdf'){const bytes=await tableReportPDF('Pilotage du support RH',`${from} au ${to} - données de démonstration`,[{key:'support',name:'Indicateurs, méthodes et répartitions',headers:rows[0].map(String),rows:rows.slice(1)}],exportPresentation(req.nextUrl.searchParams.get('presentation')));return new Response(Buffer.from(bytes),{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="support-rh-kpi.pdf"'}})}
 const cell=(v:unknown)=>'"'+String(v??'Non calculable').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
 return new Response('\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),{headers:{...headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="support-rh-kpi.csv"'}});
}
