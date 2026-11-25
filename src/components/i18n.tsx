'use client';
import {createContext,useContext,type ReactNode,type ComponentProps} from 'react';
import Link from 'next/link';
import {translate,type Locale,type TranslationValues} from '@/lib/i18n';
const LanguageContext=createContext<Locale>('fr');
export function LanguageProvider({locale,children}:{locale:Locale;children:ReactNode}){return <LanguageContext.Provider value={locale}>{children}</LanguageContext.Provider>}
export function useLanguage(){const locale=useContext(LanguageContext);return {locale,t:(key:string,values:TranslationValues={})=>translate(key,locale,values)}}
export function T({k,values}:{k:string;values?:TranslationValues}){const {t}=useLanguage();return t(k,values)}
/** Attribute translation never receives names, free text or form values. */
export function LInput(props:ComponentProps<'input'>){const {t}=useLanguage();return <input {...props} placeholder={props.placeholder?t(props.placeholder):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LTextarea(props:ComponentProps<'textarea'>){const {t}=useLanguage();return <textarea {...props} placeholder={props.placeholder?t(props.placeholder):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LSelect(props:ComponentProps<'select'>){const {t}=useLanguage();return <select {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LButton(props:ComponentProps<'button'>){const {t}=useLanguage();return <button {...props} title={props.title?t(props.title):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LLink(props:ComponentProps<typeof Link>){const {t}=useLanguage();return <Link {...props} title={props.title?t(props.title):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LNav(props:ComponentProps<'nav'>){const {t}=useLanguage();return <nav {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LSection(props:ComponentProps<'section'>){const {t}=useLanguage();return <section {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LDiv(props:ComponentProps<'div'>){const {t}=useLanguage();return <div {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function DateValue({iso,long=false,time=false}:{iso?:string;long?:boolean;time?:boolean}){const {locale}=useLanguage();if(!iso)return '—';const date=new Date(time?iso:iso.slice(0,10)+'T12:00Z');if(Number.isNaN(date.getTime()))return '—';return new Intl.DateTimeFormat(locale,{timeZone:'Europe/Paris',...(long?{dateStyle:'full'}:{dateStyle:'short'}),...(time?{timeStyle:'short'}:{})}).format(date)}
export function NumberValue({value,currency=false}:{value:number;currency?:boolean}){const {locale}=useLanguage();return new Intl.NumberFormat(locale,currency?{style:'currency',currency:'EUR'}:{maximumFractionDigits:2}).format(value)}
export function LanguageSelector(){return <span className="noria-language interface-french" lang="fr">Français</span>}
