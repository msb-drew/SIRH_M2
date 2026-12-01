import {tableReportPDF} from './table-report-pdf';
import type {ExportPresentation} from './export-presentation';
export async function reportPDF(title:string,subtitle:string,lines:string[],presentation:ExportPresentation='styled'){
 return tableReportPDF(title,subtitle,[{key:'contenu',name:'Contenu du rapport',headers:['Informations'],rows:lines.map(line=>[line])}],presentation);
}
