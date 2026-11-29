import {RecordText as LocalizedRecordText} from '@/components/i18n';

import {T} from '@/components/i18n';
import type {Row} from '@/lib/types';import {identity} from '@/lib/auth';import {actifEnabled} from '@/lib/actif';
import {CandidateCVClient,type CVDocument} from './candidate-cv-client';
export async function CandidateCV({application,skills,documents}:{application:Row;skills:string;documents:Row[]}){
 const {employee}=await identity();if(employee.role!=='RH_ADMIN')return null;
 const docs:CVDocument[]=documents.filter(d=>d.candidate_id===application.candidate_id&&/\.pdf$/i.test(d.path)).map(d=>({id:d.id,name:d.name,bucket:'sirh-documents'}));
 let attachments:Row[]=[],cvURL='';
 if(actifEnabled()){const {client}=await identity(),request=await client.from('actif_internal_applications').select('id,cv_url').eq('application_id',application.id).maybeSingle();if(request.error)throw Error('Lecture des références CV impossible.');if(request.data){const rows=await client.from('actif_recruitment_documents').select('id,filename,content_type,kind').eq('request_id',request.data.id).eq('uploaded',true);if(rows.error)throw Error('Lecture des CV privés impossible.');attachments=rows.data||[];for(const d of attachments)if(d.kind==='CV'&&d.content_type==='application/pdf')docs.push({id:d.id,name:d.filename,bucket:'actif-recruitment'});try{const u=new URL(request.data.cv_url);if(u.protocol==='https:'&&!u.username&&!u.password)cvURL=u.href}catch{}}}
 return <>{(attachments.length>0||cvURL)&&<div><h3><T k={"Pièces de la candidature interne ou de cooptation"}/></h3><ul>{attachments.map(d=><li key={d.id}><a href={'/api/recruitment-documents?id='+d.id}>{<LocalizedRecordText value={String(d.kind??'')}/>} · {d.filename} <T k={"(document privé)"}/></a></li>)}{cvURL&&<li><a href={cvURL} target="_blank" rel="noopener noreferrer"><T k={"Ouvrir le lien HTTPS du CV (site externe)"}/></a></li>}</ul>{cvURL&&<p className="muted"><T k={"Le lien externe n’est jamais téléchargé automatiquement pour l’analyse. Pour l’analyser ici, fournir le PDF textuel."}/></p>}</div>}<CandidateCVClient application={application.id} skills={skills} documents={docs}/></>;
}
