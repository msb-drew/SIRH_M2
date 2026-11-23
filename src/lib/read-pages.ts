import type {Row} from './types';
type PageResult={data:Row[]|null;error:{message:string}|null};
/** Untyped RPC schemas can infer object|array. Reject unexpected shapes at runtime. */
export async function readRpcPages(query:(from:number,to:number)=>PromiseLike<{data:unknown;error:{message:string}|null}>,size=1000){return readPages(async(from,to)=>{const result=await query(from,to);if(result.error)return {data:null,error:result.error};if(!Array.isArray(result.data))return {data:null,error:{message:'Le serveur a renvoyé une liste invalide.'}};return {data:result.data,error:null}},size)}
/** Avoid Supabase's default 1000-row truncation; callers keep stable ordering and RLS. */
export async function readPages(query:(from:number,to:number)=>PromiseLike<PageResult>,size=1000){
 const rows:Row[]=[];
 for(let page=0;page<20;page++){
  const r=await query(page*size,(page+1)*size-1);if(r.error)throw new Error(r.error.message);
  const data=r.data??[];rows.push(...data);if(data.length<size)return rows;
 }
 throw new Error('Le périmètre est trop volumineux. Affinez la période ou les filtres.');
}
