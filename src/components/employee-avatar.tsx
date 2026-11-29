'use client';
import {useState} from 'react';
import {useLanguage} from './i18n';
export function EmployeeAvatar({id,name,hasPhoto=false,large=false}:{id:number;name:string;hasPhoto?:boolean;large?:boolean}){
 const {t}=useLanguage(),[failedId,setFailedId]=useState<number|null>(null);
 const hue=(id*137.508)%360,initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join('');
 const photo=hasPhoto&&failedId!==id,source=photo?'/api/avatar?id='+id:'/avatars/neutral-'+(Math.abs(id)%6+1)+'.jpg';
 return <span className={'v3-avatar'+(large?' large':'')} style={{background:`hsl(${hue} 35% 91%)`,color:`hsl(${hue} 35% 28%)`}}><img src={source} alt={t(photo?'Avatar de {name}':'Portrait illustratif de {name}',{name})} title={photo?undefined:t('Portrait illustratif, sans déduction du genre')} onError={photo?()=>setFailedId(id):undefined} loading="lazy" width={large?140:36} height={large?140:36}/></span>;
}
