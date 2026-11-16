'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
export function PasswordField({english=false,confirm=false,fresh=false}:{english?:boolean;confirm?:boolean;fresh?:boolean}) {
 const [visible,setVisible]=useState(false);return <label>{confirm?(english?'Confirm password':'Confirmer le mot de passe'):(english?'Password':'Mot de passe')}<span className="password-control"><input name={confirm?'confirmation':'password'} type={visible?'text':'password'} autoComplete={fresh?'new-password':'current-password'} required minLength={fresh?12:8} maxLength={128}/><button type="button" onClick={()=>setVisible(!visible)} aria-pressed={visible} aria-label={visible?(english?'Hide password':'Masquer le mot de passe'):(english?'Show password':'Afficher le mot de passe')}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>;
}
