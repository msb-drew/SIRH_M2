'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {ChevronDown} from 'lucide-react';
import {moduleLinks} from '@/lib/melina-navigation';
import type {Role} from '@/lib/types';
import {useLanguage} from './i18n';
export function ModuleNavigation({role,employeeId}:{role:Role;employeeId:number}){
 const path=usePathname(),{t}=useLanguage(),group=moduleLinks(path,role,employeeId);if(!group)return null;
 return <nav className="module-navigation" aria-label={t('Navigation du module')+' '+t(group.title)}><span>{t(group.title)}</span><div>{group.items.slice(0,6).map(i=><Link key={i.href} href={i.href} aria-current={path===i.href?'page':undefined}>{t(i.label)}</Link>)}{group.items.length>6&&<details key={path}><summary>{t('Autres actions')} <ChevronDown size={14} aria-hidden="true"/></summary><div>{group.items.slice(6).map(i=><Link key={i.href} href={i.href} aria-current={path===i.href?'page':undefined}>{t(i.label)}</Link>)}</div></details>}</div></nav>;
}
