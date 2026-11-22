'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {MessageCircle,Mic,MicOff,Send,Square,X} from 'lucide-react';
import {useLanguage} from './i18n';
import type {Role} from '@/lib/types';
import type {AssistantAnswer} from '@/lib/assistant';
import {voiceSuggestions} from '@/lib/voice-assistant';
import {SpeechInput,type SpeechPhase,type SpeechWindow} from '@/lib/speech-input';
type Exchange={question:string;answer?:AssistantAnswer;failed?:boolean};
export function NoriaAssistant({firstName}:{role:Role;firstName:string}){
 const {t}=useLanguage(),router=useRouter();
 const [open,setOpen]=useState(false),[question,setQuestion]=useState(''),[history,setHistory]=useState<Exchange[]>([]),[busy,setBusy]=useState(false);
 const [phase,setPhase]=useState<SpeechPhase>('idle'),[voiceMessage,setVoiceMessage]=useState(''),[unavailable,setUnavailable]=useState('');
 const launcher=useRef<HTMLButtonElement>(null),field=useRef<HTMLInputElement>(null),scroll=useRef<HTMLDivElement>(null),previouslyOpen=useRef(false);
 const speech=useRef<SpeechInput|null>(null),request=useRef<AbortController|null>(null),locked=useRef(false);
 useEffect(()=>{
  const win=window as SpeechWindow,Constructor=win.SpeechRecognition??win.webkitSpeechRecognition;
  const policy=(document as Document&{permissionsPolicy?:{allowsFeature:(name:string)=>boolean};featurePolicy?:{allowsFeature:(name:string)=>boolean}});
  const allowed=(policy.permissionsPolicy??policy.featurePolicy)?.allowsFeature('microphone')!==false;
  if(!window.isSecureContext)setUnavailable('La dictée nécessite une connexion HTTPS ou localhost. Vous pouvez écrire votre message.');
  else if(!allowed)setUnavailable('Le contexte de cette page bloque le microphone. Ouvrez le SIRH directement dans un onglet du navigateur.');
  else if(!Constructor||!navigator.mediaDevices?.getUserMedia)setUnavailable('La dictée n’est pas disponible dans ce navigateur. Essayez Chrome ou Edge à jour, ou écrivez votre message.');
  else speech.current=new SpeechInput({create:()=>new Constructor(),microphone:()=>navigator.mediaDevices.getUserMedia({audio:true}),state:(next,message)=>{setPhase(next);setVoiceMessage(message)},transcript:text=>{setQuestion(text);field.current?.focus()}});
  const hidden=()=>{if(document.hidden)speech.current?.cancel('')};document.addEventListener('visibilitychange',hidden);
  return()=>{document.removeEventListener('visibilitychange',hidden);speech.current?.cancel('');speech.current=null;request.current?.abort();request.current=null};
 },[]);
 useEffect(()=>{if(open){field.current?.focus();previouslyOpen.current=true}else if(previouslyOpen.current){launcher.current?.focus();previouslyOpen.current=false}},[open]);
 useEffect(()=>{scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})},[history,busy,open]);
 const close=()=>{speech.current?.cancel('');setOpen(false)};
 async function ask(text:string){
  if(locked.current||!text.trim())return;
  speech.current?.cancel('');locked.current=true;setBusy(true);setQuestion('');setHistory(h=>[...h.slice(-19),{question:text.trim()}]);
  const controller=new AbortController();request.current=controller;const timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const res=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:text.trim()}),signal:controller.signal});if(!res.ok)throw Error('unavailable');
   const answer=await res.json() as AssistantAnswer;
   if(request.current!==controller)return;
   setHistory(h=>h.map((v,i)=>i===h.length-1?{...v,answer}:v));
   if(answer.navigate?.startsWith('/formation/catalogue?'))router.push(answer.navigate);
  }catch{if(request.current===controller)setHistory(h=>h.map((v,i)=>i===h.length-1?{...v,failed:true}:v))}
  finally{clearTimeout(timeout);if(request.current===controller){request.current=null;locked.current=false;setBusy(false)}}
 }
 function submit(e:FormEvent){e.preventDefault();void ask(question)}
 const active=phase!=='idle';
 return <div className="noria-assistant">
  {!open&&<button type="button" ref={launcher} className="noria-assistant-launch" aria-label={t('Ouvrir l’assistant')} aria-expanded={false} aria-controls="noria-conversation" onClick={()=>setOpen(true)}><MessageCircle aria-hidden="true" size={24}/><span>{t('Assistant Noria')}</span></button>}
  {open&&<section id="noria-conversation" className="noria-assistant-panel" role="dialog" aria-modal="false" aria-label={t('Assistant Noria')} onKeyDown={e=>{if(e.key==='Escape')close()}}>
   <header><div><strong>{t('Assistant Noria')}</strong><small>{t('Votre espace, vos démarches RH')}</small></div><button type="button" aria-label={t('Fermer l’assistant')} onClick={close}><X size={20}/></button></header>
   <div ref={scroll} className="noria-assistant-conversation" role="log" aria-live="polite" aria-relevant="additions text">
    <div className="noria-assistant-answer"><p>{t('Bonjour {name}',{name:firstName})} {t('Comment puis-je vous aider ?')}</p><p className="noria-assistant-hint">{t('Écrivez votre demande ou dictez-la. Vous pourrez relire le texte avant de l’envoyer.')}</p></div>
    {!history.length&&<div className="noria-assistant-suggestions" aria-label={t('Suggestions de commandes')}>{voiceSuggestions.map(text=><button type="button" disabled={busy} key={text} onClick={()=>{speech.current?.cancel('');setQuestion(text);field.current?.focus()}}>{t(text)}</button>)}</div>}
    {history.map((exchange,i)=><div key={i}><p className="noria-assistant-question" dir="auto">{exchange.question}</p>{exchange.answer&&<div className="noria-assistant-answer"><p>{t(exchange.answer.message,exchange.answer.values)}</p>{exchange.answer.links.map(link=><Link key={link.href} href={link.href} onClick={close}>{t(link.label)} →</Link>)}</div>}{exchange.failed&&<p role="alert">{t('Impossible de consulter votre espace pour le moment. Réessayez ou utilisez le menu.')}</p>}</div>)}
    {busy&&<p role="status">{t('Recherche…')}</p>}
   </div>
   <div className="noria-assistant-composer">
    <p id="noria-voice-status" className={'noria-voice-status'+(phase==='listening'?' is-listening':'')} role="status">{t(unavailable||voiceMessage||'La dictée remplit le message. Vous choisissez quand l’envoyer.')}</p>
    <form onSubmit={submit}>
     <button type="button" className={'noria-mic'+(active?' is-active':'')} aria-label={t(active?'Arrêter la dictée':'Dicter mon message')} aria-pressed={active} aria-describedby="noria-voice-status" disabled={busy||!!unavailable} onClick={()=>active?speech.current?.stop():void speech.current?.start()}>{active?<Square size={18}/>:unavailable?<MicOff size={18}/>:<Mic size={18}/>}</button>
     <label className="sr-only" htmlFor="noria-assistant-question">{t('Écrivez votre message…')}</label><input id="noria-assistant-question" name="question" autoComplete="off" ref={field} value={question} maxLength={500} onChange={e=>{if(active)speech.current?.cancel('Dictée arrêtée : vous modifiez le message.');setQuestion(e.target.value)}} placeholder={t('Écrivez votre message…')}/>
     <button type="submit" aria-label={t('Envoyer')} disabled={busy||!question.trim()}><Send size={18}/></button>
    </form>
    <details className="noria-voice-privacy"><summary>{t('Voix et confidentialité')}</summary><p>{t('Noria ne conserve aucun fichier audio. La dictée utilise le service du navigateur, qui peut traiter la voix en ligne. Seul le texte envoyé consulte votre espace autorisé. Aucun service payant ni IA externe n’est ajouté.')}</p></details>
   </div>
  </section>}
 </div>;
}
