'use client';
import {T as RuntimeLabelText} from '@/components/i18n';

import {LButton} from '@/components/i18n';

import {T} from '@/components/i18n';

import {useId,useRef,type ReactNode} from 'react';
export function TrainingCancelDialog({label,children}:{label:string;children:ReactNode}){const dialog=useRef<HTMLDialogElement>(null),id=useId();return <><button type="button" className="secondary" onClick={()=>dialog.current?.showModal()}>{typeof label==='string'?<RuntimeLabelText k={label}/>:label}</button><dialog ref={dialog} className="training-cancel-dialog" aria-labelledby={id}><div className="panel-heading"><h3 id={id}><T k={"Confirmer l’annulation"}/></h3><LButton type="button" aria-label="Fermer la confirmation d’annulation" onClick={()=>dialog.current?.close()}>×</LButton></div><p><T k={"L’annulation est définitive pour cette inscription. Son motif et son historique resteront conservés."}/></p>{children}<button type="button" className="secondary" onClick={()=>dialog.current?.close()}><T k={"Conserver ma demande"}/></button></dialog></>;}
