import {currentLocale} from '@/lib/i18n/server';
import {RecordText as LocalizedRecordText} from '@/components/i18n';
import Link from 'next/link';
import Image from 'next/image';
import type {Row} from '@/lib/types';
import {newsFeed,editorialNewsImage} from '@/lib/news-feed';
import {DateValue,LInput,LNav,T} from './i18n';
import './news-feed.css';

function Article({item,featured=false}:{item:Row;featured?:boolean}){
 const href='/actualites/'+item.id;
 return <article className={'news-editorial-card'+(featured?' news-editorial-featured':'')}>
  <Link href={href} className="news-editorial-image" aria-label={item.title} tabIndex={-1} aria-hidden="true"><Image src={editorialNewsImage(item)} alt="" fill sizes={featured?'(max-width: 768px) 100vw, 1100px':'(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw'} preload={featured}/></Link>
  <div className="news-editorial-body"><div className="news-editorial-meta"><span className="badge"><T k={item.category}/></span><time dateTime={item.published_on}><DateValue iso={item.published_on}/></time></div>
   <h3><Link href={href}><T k={item.title}/></Link></h3><p className="news-editorial-excerpt"><T k={item.summary}/></p>
   <div className="news-editorial-footer"><span>{item.source_name}</span><Link href={href}><T k={featured?'Lire l’article':'Lire la suite'}/> <span aria-hidden="true">→</span></Link></div>
  </div>
 </article>;
}
export async function EditorialNews({items,rh,p}:{items:Row[];rh:boolean;p:Record<string,string>}){
 const feed=newsFeed(items,p,await currentLocale()),categoryURL=(category:string)=>'/actualites?'+new URLSearchParams({...Object.fromEntries(Object.entries(p).filter(([k,v])=>!!v&&!['page','categorie','modifier','erreur','succes'].includes(k))),...(category?{categorie:category}:{})}),pageURL=(page:number)=>'/actualites?'+new URLSearchParams({...p,page:String(page)});
 return <div className="news-editorial"><div className="news-editorial-intro"><p><T k="Votre espace d’information juridique, sociale et professionnelle"/></p>{rh&&<Link href="/actualites?modifier=nouveau" className="button"><T k="Ajouter une actualité"/></Link>}</div>
  <form className="news-editorial-filters" action="/actualites"><label><T k="Rechercher"/><LInput name="q" defaultValue={p.q} placeholder="Titre ou sujet…"/></label><label><T k="Publiée depuis"/><input name="depuis" type="date" defaultValue={p.depuis}/></label>{p.categorie&&<input type="hidden" name="categorie" value={p.categorie}/>}<button type="submit"><T k="Filtrer"/></button><Link href="/actualites"><T k="Réinitialiser"/></Link></form>
  <LNav className="news-editorial-categories" aria-label="Catégories des actualités"><Link href={categoryURL('')} aria-current={!p.categorie?'page':undefined}><T k="Toutes"/></Link>{feed.categories.map(category=><Link key={category} href={categoryURL(category)} aria-current={p.categorie===category?'page':undefined}><T k={category}/></Link>)}</LNav>
  {feed.featured?<><section aria-labelledby="news-featured"><div className="news-editorial-section-title"><h2 id="news-featured"><T k="À la une"/></h2><span>{feed.total} <T k="actualité(s)"/></span></div><Article item={feed.featured} featured/></section>
   {feed.others.length>0&&<section aria-labelledby="news-latest"><h2 id="news-latest"><T k="Dernières actualités"/></h2><div className="news-editorial-grid">{feed.others.map(item=><Article key={item.id} item={item}/>)}</div></section>}
   {feed.page<feed.pages&&<div className="news-editorial-more"><Link href={pageURL(feed.page+1)} scroll={false} className="button"><T k="Voir plus d’actualités"/></Link><span>{feed.others.length+1} / {feed.total}</span></div>}
  </>:<section className="panel news-editorial-empty"><h2><T k="Aucune actualité ne correspond à ces critères."/></h2><p><T k="Modifiez votre recherche ou réinitialisez les filtres."/></p><Link href="/actualites"><T k="Réinitialiser"/></Link></section>}
  {rh&&items.some(n=>n.status!=='Publiée')&&<details className="news-editorial-drafts"><summary><T k="Gérer les brouillons et les archives"/></summary>{items.filter(n=>n.status!=='Publiée').map(n=><p key={n.id}><Link href={'/actualites/'+n.id}>{<LocalizedRecordText value={String(n.title??'')}/>}</Link> · <T k={n.status}/></p>)}</details>}
 </div>;
}
