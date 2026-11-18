import type {Row} from './types';
type PageResult={data:Row[]|null;error:{message:string}|null};
/** Avoid Supabase's default 1000-row truncation; callers keep stable ordering and RLS. */
export async function readPages(query:(from:number,to:number)=>PromiseLike<PageResult>,size=1000){
 const rows:Row[]=[];
 for(let page=0;page<20;page++){
  const r=await query(page*size,(page+1)*size-1);if(r.error)throw new Error(r.error.message);
  const data=r.data??[];rows.push(...data);if(data.length<size)return rows;
 }
 throw new Error('Le périmètre est trop volumineux. Affinez la période ou les filtres.');
}
