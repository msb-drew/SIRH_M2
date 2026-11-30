'use client';
import {T as RuntimeLabelText} from '@/components/i18n';

import {LButton,LNav} from '@/components/i18n';

import {T} from '@/components/i18n';

import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
const BusyContext=createContext<(busy:boolean)=>void>(()=>{});
export const useApplicationDrawerBusy=()=>useContext(BusyContext);
export function ApplicationDrawer({children,title,jobId,action}:{children:ReactNode;title:string;jobId:string;action:string}){
 const dialog=useRef<HTMLDialogElement>(null),router=useRouter(),base='/recrutement/offres/'+jobId,[busy,setBusy]=useState(false);
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal();return()=>{el?.close()}},[]);
 const close=()=>{if(!busy)router.replace(base,{scroll:false})};
 return <BusyContext.Provider value={setBusy}><dialog className="application-drawer" ref={dialog} aria-busy={busy} aria-labelledby="application-drawer-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}><header><div><p><T k={"Postuler ou coopter"}/></p><h2 id="application-drawer-title">{typeof title==='string'?<RuntimeLabelText k={title}/>:title}</h2></div><LButton type="button" disabled={busy} aria-label="Fermer le panneau de candidature" onClick={close}>×</LButton></header><LNav inert={busy} className="actif-tabs" aria-label="Type de démarche"><Link scroll={false} href={base+'?action=postuler'} aria-current={action!=='coopter'?'page':undefined}><T k={"Je postule"}/></Link><Link scroll={false} href={base+'?action=coopter'} aria-current={action==='coopter'?'page':undefined}><T k={"Je coopte"}/></Link></LNav><div className="application-drawer-body">{children}</div><p className="muted"><T k={"Votre dossier est transmis uniquement après confirmation de son envoi. Les pièces restent privées."}/></p></dialog></BusyContext.Provider>;
}
