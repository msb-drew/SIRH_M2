'use client';
import {useFormStatus} from 'react-dom';import {useLanguage} from './i18n';
export function SubmitButton({children,disabled=false}:{children:React.ReactNode;disabled?:boolean}){const {pending}=useFormStatus(),{t}=useLanguage();return <button type="submit" className="primary" disabled={disabled||pending} aria-busy={pending}>{pending?t('Enregistrement…'):typeof children==='string'?t(children):children}</button>}
