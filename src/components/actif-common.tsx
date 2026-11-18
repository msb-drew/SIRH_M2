
import {T} from '@/components/i18n';
import Link from 'next/link';import type {ReactNode} from 'react';
import {actifAction} from '@/app/actif-actions';import {SubmitButton} from './submit-button';
export function ActifForm({operation,back,children,className='hr-form'}:{operation:string;back:string;children:ReactNode;className?:string}){return <form action={actifAction} className={className}><input type="hidden" name="operation" value={operation}/><input type="hidden" name="back" value={back}/>{children}</form>;}
export function ActifNotice({p}:{p:Record<string,string>}){return <>{p.erreur&&<p className="notice error" role="alert"><T k={p.erreur}/></p>}{p.succes&&<p className="notice success" role="status"><T k={"L’opération a été enregistrée."}/></p>}</>;}
export function ActifHeading({title,description,back='/tableau-de-bord'}:{title:string;description?:string;back?:string}){return <header className="hr-heading"><Link href={back}><T k={"← Retour"}/></Link><h1><T k={title}/></h1>{description&&<p><T k={description}/></p>}</header>;}
export function AField({label,name,value,type='text',required=false,min,max,step}:{label:string;name:string;value?:string|number;type?:string;required?:boolean;min?:number|string;max?:number|string;step?:string}){return <label><T k={label}/><input name={name} defaultValue={value} type={type} required={required} min={min} max={max} step={step}/></label>;}
export function AText({label,name,value,required=false,maxLength=10000}:{label:string;name:string;value?:string;required?:boolean;maxLength?:number}){return <label><T k={label}/><textarea name={name} defaultValue={value} required={required} rows={4} maxLength={maxLength}/></label>;}
export function ASave({children='Enregistrer'}:{children?:ReactNode}){return <SubmitButton>{children}</SubmitButton>;}
