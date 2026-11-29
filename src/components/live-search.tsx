'use client';
import {T as RuntimeLabelText} from '@/components/i18n';

import {T} from '@/components/i18n';

import { useEffect, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
export function LiveSearch({label='Rechercher un collaborateur',placeholder='Nom, prénom ou matricule'}:{label?:string;placeholder?:string}) {
 const router=useRouter(),path=usePathname(),params=useSearchParams(),query=params.get('q')??'';
 const [value,setValue]=useState(query),[pending,startTransition]=useTransition();
 useEffect(()=>setValue(query),[query]);
 useEffect(()=>{if(value===query)return;const timer=setTimeout(()=>{const next=new URLSearchParams(params.toString());if(value.trim())next.set('q',value);else next.delete('q');next.delete('page');startTransition(()=>router.replace(path+'?'+next.toString(),{scroll:false}));},250);return()=>clearTimeout(timer);},[value,query,params,path,router]);
 return <label className="live-search">{typeof label==='string'?<RuntimeLabelText k={label}/>:label}<input name="q" type="search" value={value} onChange={e=>setValue(e.target.value)} placeholder={placeholder} autoComplete="off" aria-busy={pending}/><span className="sr-only" role="status">{pending?<T k={"Mise à jour de la liste"}/>:''}</span></label>;
}
