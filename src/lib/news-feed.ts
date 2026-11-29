import type {Row} from './types';
export function newsFeed(items:Row[],p:Record<string,string>){
 const published=items.filter(n=>n.status==='Publiée');
 const categories=[...new Set(published.map(n=>String(n.category)))].sort((a,b)=>a.localeCompare(b,'fr'));
 const needle=(p.q||'').trim().toLocaleLowerCase('fr');
 const rows=published.filter(n=>(!p.categorie||n.category===p.categorie)&&(!needle||[n.title,n.summary,n.source_name].join(' ').toLocaleLowerCase('fr').includes(needle))&&(!p.depuis||n.published_on>=p.depuis))
  .sort((a,b)=>String(b.published_on).localeCompare(String(a.published_on))||String(a.id).localeCompare(String(b.id)));
 const featured=rows.find(n=>n.featured===true)||rows[0];
 const others=rows.filter(n=>n.id!==featured?.id),pages=Math.max(1,Math.ceil(others.length/12)),page=Math.max(1,Math.min(pages,Math.trunc(Number(p.page)||1)));
 return {categories,featured,others:others.slice((page-1)*12,page*12),total:rows.length,page,pages};
}
export function newsIllustration(category:string){return category==='Protection des données'?'privacy':category==='Formation'?'training':'company';}
