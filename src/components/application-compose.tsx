'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {CheckCircle2,FileText,Info,LoaderCircle,UploadCloud,X} from 'lucide-react';
import {LInput,LTextarea,T,useLanguage} from './i18n';
import {useApplicationDrawerBusy} from './application-drawer';
import {MAX_PRIVATE_FILE_BYTES} from '@/lib/private-upload';

type DocumentKind='CV'|'Lettre de motivation';
type SavedDocument={id:string;kind:string;filename:string};
type Draft={id:string;message:string;candidate:{nom?:string;prenom?:string;email?:string;phone?:string;skills?:string};documents:SavedDocument[]};
type Props={jobId:string;kind:'Candidature'|'Cooptation';letterRequired:boolean;name:string;email:string;phone:string;skills:string;draft?:Draft;readOnly:boolean};
export function ApplicationCompose({jobId,kind,letterRequired,name,email,phone,skills,draft,readOnly}:Props){
 const {t}=useLanguage(),router=useRouter(),coopt=kind==='Cooptation',requestId=useRef(draft?.id),locked=useRef(false),request=useRef<AbortController|null>(null);
 const [files,setFiles]=useState<Partial<Record<DocumentKind,File>>>({}),[received,setReceived]=useState<Partial<Record<DocumentKind,string>>>(()=>Object.fromEntries((draft?.documents||[]).filter(d=>['CV','Lettre de motivation'].includes(d.kind)).map(d=>[d.kind,d.filename]))),[busy,setBusy]=useState(false),[phase,setPhase]=useState(''),[error,setError]=useState(''),[done,setDone]=useState('');
 useEffect(()=>()=>{request.current?.abort()},[]);
 const setDrawerBusy=useApplicationDrawerBusy();
 useEffect(()=>{setDrawerBusy(busy);return()=>setDrawerBusy(false)},[busy,setDrawerBusy]);
 const saved=draft?.candidate;
 async function jsonPost(url:string,body:unknown,signal:AbortSignal){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});const value=await r.json().catch(()=>({error:'Le serveur n’a pas confirmé la réponse. Votre dossier éventuellement préparé reste conservé.'}));if(!r.ok)throw Error(value.error||'Cette opération n’a pas abouti.');return value;}
 function choose(kind:DocumentKind,file?:File){setError('');if(file&&(file.size===0||file.size>MAX_PRIVATE_FILE_BYTES||!file.name.toLowerCase().endsWith('.pdf'))){setError('Choisissez un fichier PDF non vide de 4 Mo maximum.');return;}setFiles(previous=>({...previous,[kind]:file}));}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(locked.current||readOnly)return;
  const data=new FormData(e.currentTarget),needed:DocumentKind[]=coopt?[]:['CV',...(letterRequired?['Lettre de motivation' as const]:[])];
  if(needed.some(k=>!files[k]&&!received[k])){setError('Ajoutez le CV PDF et la lettre de motivation si l’offre l’exige.');return;}
  // Check all selected files before creating a staging dossier or uploading any attachment.
  for(const file of Object.values(files)){if(!file)continue;const head=new Uint8Array(await file.slice(0,5).arrayBuffer());if(String.fromCharCode(...head)!=='%PDF-'){setError('Le contenu d’un fichier choisi n’est pas un PDF. Remplacez ce fichier avant l’envoi.');return;}}
  if(locked.current)return;locked.current=true;setBusy(true);setError('');const controller=new AbortController();request.current=controller;let submitted=false;
  const timeout=setTimeout(()=>controller.abort(),90000);
  try{
   setPhase('Préparation de votre dossier…');
   const prepared=await jsonPost('/api/application-drawer',{operation:'prepare',jobId,kind,...(requestId.current?{requestId:requestId.current}:{}),candidate:{...(coopt?{nom:String(data.get('nom')||''),prenom:String(data.get('prenom')||''),email:String(data.get('email')||'')}:{ }),phone:String(data.get('phone')||''),skills:String(data.get('skills')||'')},message:String(data.get('message')||'')},controller.signal);
   if(typeof prepared.requestId!=='string')throw Error('La préparation n’a pas été confirmée.');requestId.current=prepared.requestId;
   if(prepared.submitted){setDone(prepared.href);return;}
   for(const documentKind of ['CV','Lettre de motivation'] as const){
    const file=files[documentKind];if(!file)continue;setPhase(documentKind==='CV'?'Dépôt du CV…':'Dépôt de la lettre de motivation…');
    const form=new FormData();form.set('request_id',prepared.requestId);form.set('kind',documentKind);form.set('file',file);form.set('pdf_only','yes');
    const response=await fetch('/api/recruitment-documents',{method:'POST',headers:{Accept:'application/json'},body:form,signal:controller.signal});const result=await response.json().catch(()=>({error:'Le dépôt du PDF n’a pas été confirmé.'}));if(!response.ok||!result.uploaded)throw Error(result.error||'Le dépôt du PDF n’a pas été confirmé.');
    setReceived(previous=>({...previous,[documentKind]:file.name}));setFiles(previous=>({...previous,[documentKind]:undefined}));
   }
   setPhase('Transmission aux recruteurs…');const result=await jsonPost('/api/application-drawer',{operation:'submit',requestId:prepared.requestId,confirmed:true},controller.signal);if(!result.submitted||typeof result.href!=='string')throw Error('L’envoi n’a pas été confirmé.');submitted=true;setDone(result.href);
  }catch(err){setError(controller.signal.aborted?'La réponse n’a pas été reçue à temps. Consultez votre suivi avant une nouvelle tentative ; celle-ci reprendra le dossier préparé.':err instanceof Error?err.message:'L’envoi n’a pas abouti. Votre dossier préparé reste conservé.');}
  finally{clearTimeout(timeout);request.current=null;locked.current=false;setBusy(false);setPhase('');if(submitted)router.prefetch('/recrutement/'+(coopt?'mes-cooptations':'mes-candidatures'));}
 }
 if(done)return <section className="application-success" role="status"><CheckCircle2 aria-hidden="true" size={44}/><h3><T k={coopt?'Cooptation soumise avec succès !':'Candidature soumise avec succès !'}/></h3><p><T k="Votre dossier a été transmis aux recruteurs. Vous pouvez suivre son avancement dans votre espace personnel."/></p><Link className="primary" href={done}><T k={coopt?'Suivre ma cooptation':'Suivre ma candidature'}/></Link></section>;
 return <section className="application-compose"><div className="application-info"><Info aria-hidden="true" size={21}/><p><T k={coopt?'Renseignez les coordonnées de la personne et vérifiez son accord avant de transmettre son dossier. Le CV est facultatif pour une cooptation.':'Votre identité est déjà renseignée. Ajoutez votre CV PDF ; la lettre de motivation est requise uniquement si l’offre le précise.'}/></p></div>
 <form onSubmit={submit} className="hr-form" aria-busy={busy}><fieldset disabled={busy}>
 <h3><T k={coopt?'La personne recommandée':'Mes informations'}/></h3>{coopt?<div className="application-identity-fields"><label><T k="Nom"/><LInput name="nom" required maxLength={200} defaultValue={saved?.nom||''}/></label><label><T k="Prénom"/><LInput name="prenom" required maxLength={200} defaultValue={saved?.prenom||''}/></label><label><T k="E-mail"/><LInput name="email" type="email" required maxLength={320} defaultValue={saved?.email||''}/></label></div>:<div className="application-prefilled"><strong>{name}</strong><span>{email}</span></div>}
 <label><T k="Téléphone (facultatif)"/><LInput name="phone" type="tel" maxLength={100} defaultValue={saved?.phone||phone}/></label><label><T k="Compétences et expérience"/><LTextarea name="skills" rows={3} maxLength={5000} defaultValue={saved?.skills??skills}/></label>
 <label><T k={coopt?'Pourquoi recommandez-vous cette personne ?':'Message aux recruteurs'}/><LTextarea name="message" rows={5} maxLength={5000} defaultValue={draft?.message||''} placeholder="Présentez votre motivation, vos expériences ou tout autre élément utile à votre candidature…"/></label>
 <h3><T k="Mes pièces jointes"/></h3>{(['CV','Lettre de motivation'] as const).map(documentKind=>{const required=!coopt&&(documentKind==='CV'||letterRequired),file=files[documentKind];return <div className="application-file" key={documentKind}><label><span><FileText aria-hidden="true" size={18}/><T k={documentKind}/> · <T k={required?'Requis':'Facultatif'}/></span><small><T k="PDF uniquement · 4 Mo maximum"/></small><span className="application-file-picker"><UploadCloud aria-hidden="true" size={20}/><T k="Choisir un PDF"/><input type="file" accept="application/pdf,.pdf" aria-label={t('Choisir un PDF')+' : '+t(documentKind)} onChange={e=>{choose(documentKind,e.currentTarget.files?.[0]);e.currentTarget.value=''}}/></span></label>{file?<div className="application-file-selected"><span>{file.name}</span><button type="button" aria-label={t('Retirer la sélection')+' : '+file.name} onClick={()=>choose(documentKind)}><X aria-hidden="true" size={16}/></button></div>:received[documentKind]?<p className="application-file-received"><CheckCircle2 aria-hidden="true" size={16}/>{received[documentKind]} · <T k="Déjà reçu dans votre dossier"/></p>:null}</div>})}
 <label className="application-consent"><input type="checkbox" name="confirmed" required/><span><T k={coopt?'Je confirme que cette personne accepte la transmission de son dossier aux recruteurs.':'Je confirme la transmission de mon dossier aux recruteurs.'}/></span></label>
 </fieldset>{error&&<p role="alert" className="notice error">{error}</p>}{readOnly&&<p className="muted"><T k="Cette prévisualisation est en lecture seule. Aucun dossier n’a été transmis."/></p>}<footer className="application-submit-actions"><button type="button" disabled={busy} onClick={()=>router.replace('/recrutement/offres/'+jobId,{scroll:false})}><T k="Annuler"/></button><button type="submit" className="primary" disabled={busy||readOnly}>{busy?<><LoaderCircle aria-hidden="true" size={17} className="application-spinner"/>{t(phase)}</>:<T k={coopt?'Soumettre ma cooptation':'Soumettre ma candidature'}/>}</button></footer><p className="sr-only" role="status">{busy?t(phase):''}</p></form></section>;
}
