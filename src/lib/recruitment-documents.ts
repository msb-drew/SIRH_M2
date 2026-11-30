/** A replacement becomes the current attachment; earlier private objects remain preserved. */
export function currentRecruitmentDocuments<T extends {id:string;request_id:string;kind:string;uploaded?:boolean;created_at?:string}>(documents:T[]):T[]{
 const current=new Map<string,T>();
 for(const doc of documents){if(!doc.uploaded)continue;const key=doc.request_id+':'+doc.kind,old=current.get(key),at=Date.parse(doc.created_at||'')||0,previous=Date.parse(old?.created_at||'')||0;if(!old||at>previous||at===previous&&doc.id>old.id)current.set(key,doc);}
 return [...current.values()];
}
