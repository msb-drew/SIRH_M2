'use client';
import {useEffect,useRef,useState} from 'react';
import {exportFileKind,type ExportPresentation} from '@/lib/export-presentation';
import {T} from './i18n';
export function requestExportPresentation():Promise<ExportPresentation|null>{return new Promise(resolve=>document.dispatchEvent(new CustomEvent('noria:export-choice',{detail:{resolve}})));}
export function ExportChooser(){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[csvNotice,setCSVNotice]=useState(false),[href,setHref]=useState(''),[mode,setMode]=useState<ExportPresentation>('styled');const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null),pending=useRef<((mode:ExportPresentation|null)=>void)|null>(null);
 useEffect(()=>{
  function click(event:MouseEvent){const a=(event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');if(!a||event.defaultPrevented)return;const kind=exportFileKind(a.href,location.origin);if(kind==='csv'){setCSVNotice(true);return;}if(kind!=='pdf'&&kind!=='xlsx')return;event.preventDefault();trigger.current=a;setError('');setMode('styled');setHref(a.href);}
  function choose(event:Event){pending.current=(event as CustomEvent).detail.resolve;trigger.current=document.activeElement as HTMLElement;setError('');setMode('styled');setHref('custom');}
  document.addEventListener('noria:export-choice',choose);document.addEventListener('click',click,true);return()=>{document.removeEventListener('noria:export-choice',choose);document.removeEventListener('click',click,true)};
 },[]);
 useEffect(()=>{if(href)dialog.current?.showModal()},[href]);
 const close=()=>{pending.current?.(null);pending.current=null;dialog.current?.close();setHref('');trigger.current?.focus();};
 return <>{csvNotice&&<aside className="noria-csv-notice" role="status"><T k="CSV : données brutes uniquement, sans mise en forme visuelle Excel."/><button aria-label="Fermer le message CSV" onClick={()=>setCSVNotice(false)}>×</button></aside>}<dialog ref={dialog} className="noria-export-dialog" aria-labelledby="export-title" onCancel={close}><h2 id="export-title"><T k="Exporter votre rapport"/></h2><p><T k="Souhaitez-vous télécharger les données brutes ou un rapport mis en forme ?"/></p><fieldset><legend><T k="Présentation du fichier"/></legend>{(['raw','styled'] as const).map(value=><label key={value} className={mode===value?'selected':''}><input type="radio" name="export-presentation" value={value} checked={mode===value} onChange={()=>setMode(value)}/><span><strong><T k={value==='raw'?'Données brutes':'Rapport mis en forme'}/></strong><small><T k={value==='raw'?'Données et colonnes conservées, présentation minimale.':'Titres, tableaux lisibles et couleurs Noria RH ; mêmes valeurs métier.'}/></small></span></label>)}</fieldset><p className="muted"><T k="Le format PDF ou Excel et les filtres sélectionnés sont conservés."/></p>{error&&<p className="notice error" role="alert">{error}</p>}<footer><button type="button" disabled={busy} onClick={close}><T k="Annuler"/></button><button type="button" className="primary" disabled={busy} onClick={async()=>{if(pending.current){pending.current(mode);pending.current=null;close();return;}const u=new URL(href);u.searchParams.set('presentation',mode);setBusy(true);setError('');try{
 const response=await fetch(u.href,{cache:'no-store'});if(!response.ok)throw Error('Le téléchargement n’a pas abouti. Vos données sont conservées ; réessayez ou vérifiez vos autorisations.');
 const type=response.headers.get('content-type')||'';if(!type.includes('pdf')&&!type.includes('spreadsheetml'))throw Error('Le serveur n’a pas renvoyé le format demandé.');
 const blob=await response.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=/filename="?([^";]+)"?/.exec(response.headers.get('content-disposition')||'')?.[1]||('rapport.'+(type.includes('pdf')?'pdf':'xlsx'));a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);close();
 }catch(e){setError(e instanceof Error?e.message:'Export indisponible.');}finally{setBusy(false);}
}}><T k={busy?"Préparation…":"Télécharger"}/></button></footer></dialog></>;
}
