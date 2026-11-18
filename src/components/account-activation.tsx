'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {activateAccount} from '@/app/activation-action';
import {useLanguage} from './i18n';
import {SubmitButton} from './submit-button';
export function AccountActivation({failed}:{failed:boolean}){
 const [invitation,setInvitation]=useState<{token:string;type:string}|null>(null),{t}=useLanguage();
 useEffect(()=>{const values=new URLSearchParams(window.location.hash.slice(1)),token=values.get('token_hash'),type=values.get('type');if(token&&['invite','recovery'].includes(type||''))setInvitation({token,type:type!});window.history.replaceState(null,'',window.location.pathname+window.location.search)},[]);
 return <main className="public-form"><Link href="/connexion">{t('← Connexion')}</Link><h1>{t('Activer mon accès')}</h1><p>{t('Ce lien est personnel et à usage unique. Vous choisirez ensuite votre propre mot de passe, sans le communiquer aux RH.')}</p>{failed?<p className="notice error" role="alert">{t('Ce lien est absent, expiré ou déjà utilisé. Demandez une nouvelle invitation à votre administratrice.')}</p>:invitation?<form action={activateAccount}><input type="hidden" name="token_hash" value={invitation.token}/><input type="hidden" name="type" value={invitation.type}/><SubmitButton>{t('Continuer vers mon mot de passe')}</SubmitButton></form>:<p role="status">{t('Ouvrez le lien personnel complet qui vous a été remis. Aucun mot de passe ne doit être envoyé dans une conversation.')}</p>}</main>;
}
