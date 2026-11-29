import {translate,type Locale} from './i18n';
import {featuredNewsId,editorialNewsAssets} from './news-assets';
import type {Row} from './types';
export function newsFeed(items:Row[],p:Record<string,string>,locale:Locale='fr'){
 const published=items.filter(n=>n.status==='Publiée');
 const categories=[...new Set(published.map(n=>String(n.category)))].sort((a,b)=>a.localeCompare(b,'fr'));
 const needle=(p.q||'').trim().toLocaleLowerCase('fr');
 const rows=published.filter(n=>(!p.categorie||n.category===p.categorie)&&(!needle||[n.title,n.summary,n.source_name,translate(String(n.title||''),locale),translate(String(n.summary||''),locale)].join(' ').toLocaleLowerCase('fr').includes(needle))&&(!p.depuis||n.published_on>=p.depuis))
  .sort((a,b)=>String(b.published_on).localeCompare(String(a.published_on))||String(a.id).localeCompare(String(b.id)));
 const featured=rows.find(n=>n.id===featuredNewsId)||rows.find(n=>n.featured===true)||rows[0];
 const others=rows.filter(n=>n.id!==featured?.id),pages=Math.max(1,Math.ceil(others.length/6)),page=Math.max(1,Math.min(pages,Math.trunc(Number(p.page)||1)));
 return {categories,featured,others:others.slice(0,page*6),total:rows.length,page,pages};
}
export function newsIllustration(category:string){return category==='Protection des données'?'privacy':category==='Formation'?'training':'company';}

export function editorialNewsImage(item:Row){const slug=editorialNewsAssets[String(item.id)];return slug?'/news/editorial/'+slug+'.jpg':'/news/'+newsIllustration(String(item.category))+'.svg';}
