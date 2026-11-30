export type TrainingRequestRow={id:string;title:string;person:string;session:string;date:string;status:string;canDecide:boolean;managerApproved?:boolean;service?:string;format?:string;requestedAt?:string};
export type TrainingRequestFilter={tab:string;query:string;session:string;status:string;service:string;format:string;from:string;to:string;dateField:'session'|'request';sort:'oldest'|'newest'|'session'|'status'};
export const trainingSearch=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
export function trainingGroup(e:TrainingRequestRow,key:string){
 if(key==='all'||!key)return true;
 if(key==='decide')return e.canDecide;
 if(key==='processing'||key==='RH')return e.status==='RH';
 if(key==='approved')return e.managerApproved===true;
 if(key==='confirmed')return ['Confirmée','Suivie'].includes(e.status);
 if(key==='pending')return ['Manager','RH'].includes(e.status);
 if(key==='history')return ['Suivie','Refusée','Annulée'].includes(e.status);
 return e.status===key;
}
/** Sort the entire authorized filtered set before paging; unknown dates stay last. */
export function filterTrainingRequests<T extends TrainingRequestRow>(entries:T[],f:TrainingRequestFilter,translate:(s:string)=>string=(s)=>s):T[]{
 const q=trainingSearch(f.query);
 return entries.filter(e=>trainingGroup(e,f.tab)&&trainingGroup(e,f.status)&&(!f.session||e.session===f.session)&&(!f.service||e.service===f.service)&&(!f.format||e.format===f.format)&&(!q||trainingSearch([e.person,e.title,translate(e.title),e.service].join(' ')).includes(q))&&(()=>{const date=(f.dateField==='request'?e.requestedAt:e.date)?.slice(0,10);return !(f.from||f.to)||!!date&&(!f.from||date>=f.from)&&(!f.to||date<=f.to)})()).sort((a,b)=>{
  if(f.sort==='status')return a.status.localeCompare(b.status,'fr')||a.id.localeCompare(b.id);
  const dateA=f.sort==='session'?a.date:a.requestedAt,dateB=f.sort==='session'?b.date:b.requestedAt;
  if(!dateA||!dateB)return dateA?-1:dateB?1:a.id.localeCompare(b.id);
  return (f.sort==='newest'?dateB.localeCompare(dateA):dateA.localeCompare(dateB))||a.id.localeCompare(b.id);
 });
}
