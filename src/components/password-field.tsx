'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';import {useLanguage} from './i18n';
export function PasswordField({english=false,confirm=false,fresh=false}:{english?:boolean;confirm?:boolean;fresh?:boolean}) {
 const {t,locale}=useLanguage();const label=(fr:string,en:string)=>locale==='fr'&&english?en:t(fr);const [visible,setVisible]=useState(false);return <label>{confirm?label('Confirmer le mot de passe','Confirm password'):label('Mot de passe','Password')}<span className="password-control"><input name={confirm?'confirmation':'password'} type={visible?'text':'password'} autoComplete={fresh?'new-password':'current-password'} required minLength={fresh?12:8} maxLength={128}/><button type="button" onClick={()=>setVisible(!visible)} aria-pressed={visible} aria-label={visible?label('Masquer le mot de passe','Hide password'):label('Afficher le mot de passe','Show password')}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>;
}
