'use client';
import {useLanguage} from './i18n';
export function EmployeeAvatar({id,name,hasPhoto=false,large=false}:{id:number;name:string;hasPhoto?:boolean;large?:boolean}){
 const {t}=useLanguage();
 const hue=(id*137.508)%360,initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join('');
 return <span className={'v3-avatar'+(large?' large':'')} style={{background:`hsl(${hue} 35% 91%)`,color:`hsl(${hue} 35% 28%)`}}>{hasPhoto?<img src={'/api/avatar?id='+id} alt={t('Avatar de {name}',{name})} loading="lazy" width={large?72:36} height={large?72:36}/>:<svg viewBox="0 0 64 64" role="img" aria-label={t('Avatar de {name}',{name})}><circle cx="32" cy="22" r={11+(id%3)} fill="currentColor" opacity=".25"/><path d="M10 59q0-25 22-25t22 25" fill="currentColor" opacity=".25"/><text x="32" y="54" textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">{initials}</text></svg>}</span>;
}
