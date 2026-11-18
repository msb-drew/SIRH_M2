import {T} from '@/components/i18n';
import {SubmitButton} from './submit-button';
import { act } from '@/app/actions';
import type { ReactNode } from 'react';
export function Action({type,back,children,className='form-grid'}:{type:string;back:string;children:ReactNode;className?:string}){return <form action={act} className={className}><input type="hidden" name="action" value={type}/><input type="hidden" name="back" value={back}/>{children}</form>}
export function Field({label,name,type='text',value,required=true,min,step}:{label:string;name:string;type?:string;value?:string|number;required?:boolean;min?:string|number;step?:string}){return <label><T k={label}/><input name={name} type={type} defaultValue={value} required={required} min={min} step={step}/></label>}
export function Select({label,name,options,value}:{label:string;name:string;options:(string|{value:string;label:string})[];value?:string}){return <label><T k={label}/><select name={name} defaultValue={value} required>{options.map(o=>typeof o==='string'?<option key={o} value={o}><T k={o}/></option>:<option key={o.value} value={o.value}>{o.label}</option>)}</select></label>}
export function Hidden({name,value}:{name:string;value:string|number}){return <input type="hidden" name={name} value={value}/>}
export function Submit({children='Enregistrer'}:{children?:ReactNode}){return <SubmitButton>{children}</SubmitButton>}
export function Empty({children='Aucun élément pour le moment.'}:{children?:ReactNode}){return <p className="empty">{typeof children==='string'?<T k={children}/>:children}</p>}
export function Badge({children}:{children:ReactNode}){return <span className="badge">{typeof children==='string'?<T k={children}/>:children}</span>}
