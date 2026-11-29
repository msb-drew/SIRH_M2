import type {Row} from '@/lib/types';
import {DateValue,T} from './i18n';
import {PrivateUploadForm} from './private-upload-form';
export function CandidateDocuments({candidateId,documents}:{candidateId:string;documents:Row[]}){
 const versions=documents.filter(d=>d.candidate_id===candidateId&&(!d.upload_state||d.upload_state==='ready')).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))||String(b.id).localeCompare(String(a.id)));
 return <section aria-labelledby="candidate-documents"><h3 id="candidate-documents"><T k="CV et documents privés"/></h3>
  {versions.map((doc,index)=><div className="candidate-document-version" key={doc.id}><p><strong>{doc.name}</strong>{index===0&&<span className="badge"><T k="Dernier dépôt"/></span>}</p><p className="muted"><DateValue iso={doc.created_at}/></p><p><a href={'/api/documents?id='+doc.id} target="_blank" rel="noopener noreferrer"><T k="Ouvrir le document"/></a>{' · '}<a href={'/api/documents?id='+doc.id+'&download=1'}><T k="Télécharger"/></a></p></div>)}
  {!versions.length&&<p><T k="Aucun CV enregistré dans ce dossier."/></p>}
  <PrivateUploadForm action="/api/documents" label={versions.length?'Enregistrer la nouvelle version du CV':'Enregistrer le CV'}>
   <input type="hidden" name="kind" value="candidate"/><input type="hidden" name="id" value={candidateId}/><input type="hidden" name="category" value="CV"/>
   <label><T k="CV PDF, PNG ou JPEG, 4 Mo maximum"/><input type="file" name="file" accept="application/pdf,image/png,image/jpeg" required/></label>
  </PrivateUploadForm><p className="hr-help"><T k="Une nouvelle version conserve le dépôt précédent dans l’historique du dossier."/></p>
 </section>;
}
