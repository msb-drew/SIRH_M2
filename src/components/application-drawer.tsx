'use client';
import {T as RuntimeLabelText} from '@/components/i18n';

import {LButton,LNav} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useEffect,useRef,type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
export function ApplicationDrawer({children,title,jobId,action}:{children:ReactNode;title:string;jobId:string;action:string}){
 const dialog=useRef<HTMLDialogElement>(null),router=useRouter(),base='/recrutement/offres/'+jobId;
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal();return()=>{el?.close()}},[]);
 const close=()=>router.replace(base,{scroll:false});
 return <dialog className="application-drawer" ref={dialog} aria-labelledby="application-drawer-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}><header><div><p><T k={"Postuler ou coopter"}/></p><h2 id="application-drawer-title">{typeof title==='string'?<RuntimeLabelText k={title}/>:title}</h2></div><LButton type="button" aria-label="Fermer le panneau de candidature" onClick={close}>×</LButton></header><LNav className="actif-tabs" aria-label="Type de démarche"><Link scroll={false} href={base+'?action=postuler'} aria-current={action!=='coopter'?'page':undefined}><T k={"Je postule"}/></Link><Link scroll={false} href={base+'?action=coopter'} aria-current={action==='coopter'?'page':undefined}><T k={"Je coopte"}/></Link></LNav>{children}<p className="muted"><T k={"Le brouillon permet de déposer vos pièces avant de confirmer l’envoi. Fermer ce panneau ne transmet aucune candidature."}/></p></dialog>;
}
