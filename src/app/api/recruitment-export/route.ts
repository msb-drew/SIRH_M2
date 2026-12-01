import {tableReportPDF} from '@/lib/table-report-pdf';
import {exportPresentation} from '@/lib/export-presentation';
import {NextRequest} from 'next/server';
import {identity} from '@/lib/auth';
import {loadData} from '@/lib/data';
import {filterRecruitment,recruitmentTables} from '@/lib/recruitment-statistics';
import {recruitmentCSV,recruitmentWorkbook} from '@/lib/recruitment-workbook';
import {reportPDF} from '@/lib/pdf';
export const dynamic='force-dynamic';
export async function GET(req:NextRequest){
 const {employee}=await identity();if(!['RH_ADMIN','MANAGER'].includes(employee.role))return new Response('Accès refusé',{status:403});
 const p=Object.fromEntries(req.nextUrl.searchParams),tables=recruitmentTables(filterRecruitment(await loadData('recrutement'),p),p),format=p.format||'pdf';
 const headers={'Cache-Control':'private, no-store','Content-Disposition':`attachment; filename="noria-recrutement.${format==='xlsx'?'xlsx':format==='csv'?'csv':'pdf'}"`};
 if(format==='csv'){const table=tables.find(t=>t.key===(p.table||'synthese'));if(!table)return new Response('Tableau inconnu',{status:400});return new Response(recruitmentCSV(table),{headers:{...headers,'Content-Type':'text/csv; charset=utf-8'}})}
 if(format==='xlsx')return new Response(Buffer.from(recruitmentWorkbook(tables,exportPresentation(p.presentation))),{headers:{...headers,'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}});
 if(format!=='pdf')return new Response('Format inconnu',{status:400});
 const bytes=await tableReportPDF('Bilan du recrutement','Périmètre du profil connecté · '+new Date().toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'}),tables,exportPresentation(p.presentation));
 return new Response(Buffer.from(bytes),{headers:{...headers,'Content-Type':'application/pdf'}});
}
