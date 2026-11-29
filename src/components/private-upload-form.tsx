'use client';
import {useRef,useState,type ReactNode,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {T} from './i18n';
/** Keeps the draft and the chosen file in place when a network or storage operation fails. */
export function PrivateUploadForm({action,children,disabled=false,label='Déposer le fichier'}:{action:string;children:ReactNode;disabled?:boolean;label?:string}){
 const router=useRouter(),lock=useRef(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false);
 async function upload(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(lock.current)return;const form=event.currentTarget,data=new FormData(form),file=data.get('file');
  if(!(file instanceof File)||!file.size||file.size>4194304){setFailed(true);setMessage('Choisissez un fichier non vide de 4 Mo maximum.');return;}
  lock.current=true;setBusy(true);setFailed(false);setMessage('Envoi et vérification du fichier en cours…');
  try{const response=await fetch(action,{method:'POST',body:data,headers:{Accept:'application/json'}}),type=response.headers.get('content-type')||'';
   if(!type.includes('application/json'))throw Error(response.status===413?'Le fichier dépasse la taille autorisée.':'Le dépôt n’a pas pu être confirmé. Votre brouillon est conservé.');
   const result=await response.json();if(!response.ok||!result.uploaded)throw Error(result.error||'Le fichier n’a pas pu être enregistré.');
   setMessage('Fichier enregistré et vérifié : '+result.name);form.reset();
   // A new server render also clears an earlier submission error from the URL.
   if(typeof result.href==='string'&&result.href.startsWith('/')&&!result.href.startsWith('//'))router.replace(result.href,{scroll:false});else router.refresh();
  }catch(error){setFailed(true);setMessage((error instanceof Error?error.message:'Envoi impossible.')+' Vous pouvez réessayer avec ce même brouillon.');}
  finally{lock.current=false;setBusy(false);}
 }
 return <form action={action} method="post" encType="multipart/form-data" className="hr-form" onSubmit={upload} aria-busy={busy}>
  <fieldset disabled={disabled||busy} className="private-upload-fields">{children}<button type="submit" disabled={disabled||busy}><T k={busy?'Envoi en cours…':label}/></button></fieldset>
  <p role={failed?'alert':'status'} className={failed?'notice error':'hr-help'}>{<T k={message||'Sélectionnez le fichier, puis déposez-le. Sa sélection seule ne l’enregistre pas.'}/>}</p>
 </form>;
}
