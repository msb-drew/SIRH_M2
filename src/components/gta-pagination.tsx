import Link from 'next/link';import {viewSearch} from '@/lib/view-search';
export function GtaPagination({p,page,pages,count,first,last,pageKey='page',anchor=''}:{p:Record<string,string>;page:number;pages:number;count:number;first:number;last:number;pageKey?:string;anchor?:string}){
 const href=(n:number)=>'?'+viewSearch(p,{[pageKey]:String(n)})+anchor;
 return <nav className="gta-pagination" aria-label={pageKey==='page'?'Pagination des résultats':'Pagination des demandes à examiner'}><span>{first}–{last} sur {count} · Page {page} sur {pages}</span><div>{page>1&&<Link href={href(page-1)}>← Précédent</Link>}{page<pages&&<Link href={href(page+1)}>Suivant →</Link>}</div></nav>;
}
