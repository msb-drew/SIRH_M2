export type ExportPresentation='raw'|'styled';
export const exportPresentation=(value:string|null|undefined):ExportPresentation=>value==='raw'?'raw':'styled';
/** Detect only existing download endpoints; never reinterpret an ordinary CSV as XLSX. */
export function exportFileKind(href:string,origin:string):'pdf'|'xlsx'|'csv'|null{
 const u=new URL(href,origin);if(u.origin!==origin)return null;
 const path=u.pathname,p=u.searchParams;
 if(!/^\/api\/(?:export|formation-export|adp-export|reporting-export|recruitment-export|support-export|employee-export|entretiens-export|paie-export)$/.test(path))return null;
 const explicit=p.get('filetype')||p.get('format');if(explicit==='xlsx'||explicit==='csv'||explicit==='pdf')return explicit;
 if(path==='/api/employee-export'||path==='/api/entretiens-export'||path==='/api/recruitment-export'||path==='/api/adp-export'&&(!p.get('kind')||p.get('kind')==='effectifs'))return 'pdf';
 if(path==='/api/export'&&['formation','recrutement','effectifs'].includes(p.get('kind')||''))return 'pdf';
 return 'csv';
}
