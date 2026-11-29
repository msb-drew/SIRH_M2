'use client';
import {createContext,useContext,useState,useEffect,useRef,type ReactNode,type ComponentProps} from 'react';
import Link from 'next/link';
import {Globe,ChevronDown,Check} from 'lucide-react';
import {locales,localeNames,translate,type Locale,type TranslationValues} from '@/lib/i18n';
import {businessDescription,businessLabel} from '@/lib/business-display';
const LanguageContext=createContext<{locale:Locale;change:(locale:Locale)=>void}>({locale:'fr',change:()=>{}});
export function LanguageProvider({locale,children}:{locale:Locale;children:ReactNode}){const [active,change]=useState(locale);useEffect(()=>{document.documentElement.lang=active;document.documentElement.dir=active==='ar'?'rtl':'ltr';},[active]);return <LanguageContext.Provider value={{locale:active,change}}>{children}</LanguageContext.Provider>}
export function useLanguage(){const {locale}=useContext(LanguageContext);return {locale,t:(key:string,values:TranslationValues={})=>translate(key,locale,values)}}
export function T({k,values}:{k:string;values?:TranslationValues}){const {t}=useLanguage();return t(k,values)}
export function RecordText({value,description=false}:{value:string;description?:boolean}){
 const {t,locale}=useLanguage(),[originalFor,setOriginalFor]=useState(''),display=description?businessDescription(value):{text:value,pedagogical:false},translated=t(display.text),key=locale+':'+value,original=originalFor===key;
 if(!description)return t(businessLabel(value));
 return <span className="translated-record">{locale!=='fr'&&translated===display.text&&<small className="original-content-label">{t('Texte original')}</small>}<span>{original?display.text:translated}{display.pedagogical?' · '+t('Programme pédagogique'):''}</span>{translated!==display.text&&<button type="button" className="record-original-toggle" aria-pressed={original} onClick={()=>setOriginalFor(original?'':key)}>{t(original?'Voir la traduction':'Voir le texte original')}</button>}</span>;
}
/** Attribute translation never receives names, free text or form values. */
export function LInput(props:ComponentProps<'input'>){const {t}=useLanguage();return <input {...props} placeholder={props.placeholder?t(props.placeholder):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LTextarea(props:ComponentProps<'textarea'>){const {t}=useLanguage();return <textarea {...props} placeholder={props.placeholder?t(props.placeholder):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LSelect(props:ComponentProps<'select'>){const {t}=useLanguage();return <select {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LButton(props:ComponentProps<'button'>){const {t}=useLanguage();return <button {...props} title={props.title?t(props.title):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LLink(props:ComponentProps<typeof Link>){const {t}=useLanguage();return <Link {...props} title={props.title?t(props.title):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LNav(props:ComponentProps<'nav'>){const {t}=useLanguage();return <nav {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LSection(props:ComponentProps<'section'>){const {t}=useLanguage();return <section {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LDiv(props:ComponentProps<'div'>){const {t}=useLanguage();return <div {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LAside(props:ComponentProps<'aside'>){const {t}=useLanguage();return <aside {...props} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LSpan(props:ComponentProps<'span'>){const {t}=useLanguage();return <span {...props} title={props.title?t(props.title):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LAnchor(props:ComponentProps<'a'>){const {t}=useLanguage();return <a {...props} title={props.title?t(props.title):undefined} aria-label={props['aria-label']?t(props['aria-label']):undefined}/>}
export function LImg(props:ComponentProps<'img'>){const {t}=useLanguage();return <img {...props} alt={props.alt?t(props.alt):undefined}/>}
export function DateValue({iso,long=false,time=false}:{iso?:string;long?:boolean;time?:boolean}){const {locale}=useLanguage();if(!iso)return '—';const date=new Date(time?iso:iso.slice(0,10)+'T12:00Z');if(Number.isNaN(date.getTime()))return '—';return new Intl.DateTimeFormat(locale,{timeZone:'Europe/Paris',...(long?{dateStyle:'full'}:{dateStyle:'short'}),...(time?{timeStyle:'short'}:{})}).format(date)}
export function NumberValue({value,currency=false}:{value:number;currency?:boolean}){const {locale}=useLanguage();return new Intl.NumberFormat(locale,currency?{style:'currency',currency:'EUR'}:{maximumFractionDigits:2}).format(value)}
/** Localize display strings only; never identifiers, personal names or stored values. */
export function TableText({value,header}:{value:string;header:string}){
 const {t,locale}=useLanguage();
 if(/nom|prénom|collaborateur|matricule|identifiant|e-mail|courriel|téléphone|adresse|organisme|source|commentaire|motif/i.test(header))return value;
 const date=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
 if(date&&/date|échéance|visite|session|création|publication/i.test(header))return <DateValue iso={date[3]+'-'+date[2]+'-'+date[1]}/>;
 if(/coût|budget|montant|prime|solde|durée|heures|jours|taux/i.test(header)){
  const match=/^([−\-+]?\d[\d\s\u00a0\u202f]*(?:,\d+)?)\s*(€|%|h|j)?$/.exec(value.trim());
  if(match){const n=Number(match[1].replace(/\s|\u00a0|\u202f/g,'').replace('−','-').replace(',','.'));if(Number.isFinite(n))return match[2]==='€'?<NumberValue value={n} currency/>:<>{new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(n)}{match[2]?' '+match[2]:''}</>;}
 }
 return t(value);
}
export function LanguageSelector(){
 const {locale,change}=useContext(LanguageContext),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[open]);
 useEffect(()=>{if(open)root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()},[open]);
 async function choose(next:Locale){const previous=locale;change(next);setOpen(false);setBusy(true);setError('');try{const r=await fetch('/api/locale',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({locale:next})});if(!r.ok)throw Error();}catch{change(previous);setError(translate('La langue n’a pas pu être enregistrée. Réessayez.',previous));}finally{setBusy(false);button.current?.focus();}}
 return <div ref={root} className="noria-language language-selector" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);button.current?.focus()}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();if(!open){setOpen(true);return}const items=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')||[]),at=items.indexOf(document.activeElement as HTMLButtonElement);items[e.key==='Home'?0:e.key==='End'?items.length-1:(at+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}else if(e.key==='Tab')setOpen(false)}}><button type="button" ref={button} aria-label={translate('Langue de l’interface',locale)} aria-expanded={open} aria-haspopup="menu" disabled={busy} onClick={()=>setOpen(!open)}><Globe size={16}/><span>{localeNames[locale]}</span><ChevronDown size={13}/></button>{open&&<div className="language-menu" role="menu">{locales.map(code=><button type="button" role="menuitemradio" aria-checked={code===locale} key={code} onClick={()=>choose(code)} lang={code} dir={code==='ar'?'rtl':'ltr'}><span>{localeNames[code]}</span>{code===locale&&<Check size={16}/>}</button>)}</div>}{error&&<span role="alert" className="language-error">{error}</span>}</div>;
}
