'use client';
import {useFormStatus} from 'react-dom';
export function SubmitButton({children,disabled=false}:{children:React.ReactNode;disabled?:boolean}){const {pending}=useFormStatus();return <button type="submit" className="primary" disabled={disabled||pending} aria-busy={pending}>{pending?'Enregistrement…':children}</button>}
